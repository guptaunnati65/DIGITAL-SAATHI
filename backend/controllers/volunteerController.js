const User = require('../models/User');
const HelpRequest = require('../models/HelpRequest');
const { buildPagination, escapeRegex } = require('../utils/validators');

// @desc    List active volunteers
// @route   GET /api/volunteers
// @access  Public / Authenticated
const getVolunteers = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { search, skill } = req.query;

    const filter = { role: 'volunteer', isActive: true };
    if (skill) {
      filter.skills = { $regex: new RegExp(escapeRegex(skill), 'i') };
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { department: regex }, { skills: regex }, { bio: regex }];
    }

    const [volunteers, total] = await Promise.all([
      User.find(filter)
        .select('name department bio skills availability averageRating totalRatings createdAt')
        .sort('-averageRating -createdAt')
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      volunteers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending help requests available to accept
// @route   GET /api/volunteers/available-requests
// @access  Private (Volunteer)
const getAvailableRequests = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { category, priority, search, sort = '-createdAt' } = req.query;

    const filter = { status: 'Pending', volunteer: null };
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { requiredSkills: regex }, { location: regex }];
    }

    const allowedSorts = ['createdAt', '-createdAt', 'preferredDate', '-preferredDate'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [requests, total] = await Promise.all([
      HelpRequest.find(filter)
        .populate('student', 'name department')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      HelpRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      requests,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a pending help request (atomic to prevent duplicate acceptance)
// @route   POST /api/volunteers/accept/:id
// @access  Private (Volunteer)
const acceptRequest = async (req, res, next) => {
  try {
    const updatedRequest = await HelpRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'Pending',
        volunteer: null,
      },
      {
        $set: {
          volunteer: req.user._id,
          status: 'Accepted',
        },
        $push: {
          statusHistory: {
            status: 'Accepted',
            note: `Accepted by volunteer ${req.user.name}.`,
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
        },
      },
      { new: true }
    )
      .populate('student', 'name email phone department')
      .populate('volunteer', 'name email skills averageRating totalRatings');

    if (!updatedRequest) {
      const existing = await HelpRequest.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Help request not found.',
        });
      }
      if (existing.status === 'Completed') {
        return res.status(409).json({
          success: false,
          message: 'Completed requests cannot be accepted again.',
        });
      }
      if (existing.status === 'Cancelled') {
        return res.status(409).json({
          success: false,
          message: 'This request has been cancelled by the student.',
        });
      }
      return res.status(409).json({
        success: false,
        message: 'This request has already been accepted by another volunteer.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Help request accepted! You can now coordinate with the student.',
      request: updatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get requests assigned to logged-in volunteer
// @route   GET /api/volunteers/my-requests
// @access  Private (Volunteer)
const getVolunteerRequests = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { status, search, sort = '-updatedAt' } = req.query;

    const filter = { volunteer: req.user._id };
    if (status && status !== 'All') filter.status = status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const allowedSorts = ['createdAt', '-createdAt', 'updatedAt', '-updatedAt'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-updatedAt';

    const [requests, total, summaryAgg] = await Promise.all([
      HelpRequest.find(filter)
        .populate('student', 'name email phone department')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      HelpRequest.countDocuments(filter),
      HelpRequest.aggregate([
        { $match: { volunteer: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const summary = { total: 0, Accepted: 0, 'In Progress': 0, Completed: 0 };
    summaryAgg.forEach((s) => {
      if (summary[s._id] !== undefined) summary[s._id] = s.count;
      summary.total += s.count;
    });

    res.status(200).json({
      success: true,
      requests,
      summary,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update progress status of an assigned request
// @route   PUT /api/volunteers/update-status/:id
// @access  Private (Volunteer)
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowedTransitions = {
      Accepted: ['In Progress', 'Completed'],
      'In Progress': ['Completed'],
    };

    const request = await HelpRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Help request not found.' });
    }

    if (!request.volunteer || String(request.volunteer) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only update requests assigned to you.',
      });
    }

    const validNext = allowedTransitions[request.status] || [];
    if (!validNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from "${request.status}" to "${status}".`,
      });
    }

    request.status = status;
    if (status === 'Completed') {
      request.completedAt = new Date();
    }

    request.statusHistory.push({
      status,
      note:
        note && String(note).trim()
          ? String(note).trim()
          : status === 'In Progress'
            ? `Volunteer ${req.user.name} started working on this request.`
            : `Marked as completed by volunteer ${req.user.name}.`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    await request.save();
    await request.populate('student', 'name email phone department');
    await request.populate('volunteer', 'name email skills averageRating totalRatings');

    res.status(200).json({
      success: true,
      message: `Request status updated to "${status}".`,
      request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVolunteers,
  getAvailableRequests,
  acceptRequest,
  getVolunteerRequests,
  updateRequestStatus,
};
