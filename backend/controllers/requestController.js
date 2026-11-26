const HelpRequest = require('../models/HelpRequest');
const Feedback = require('../models/Feedback');
const { parseSkills, buildPagination, escapeRegex } = require('../utils/validators');

// @desc    Create a new help request
// @route   POST /api/requests
// @access  Private (Student)
const createRequest = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      requiredSkills,
      location,
      preferredDate,
      additionalInstructions,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required.',
      });
    }

    const helpRequest = await HelpRequest.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      priority: priority || 'Medium',
      requiredSkills: parseSkills(requiredSkills),
      location: location ? String(location).trim() : 'Online',
      preferredDate: preferredDate || null,
      additionalInstructions: additionalInstructions ? String(additionalInstructions).trim() : '',
      student: req.user._id,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note: 'Help request created and awaiting volunteer assignment.',
          updatedBy: req.user._id,
          updatedAt: new Date(),
        },
      ],
    });

    const populated = await helpRequest.populate('student', 'name email department');

    res.status(201).json({
      success: true,
      message: 'Help request created successfully.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get requests scoped by role with pagination, filtering, and sorting
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { status, category, priority, search, sort = '-createdAt' } = req.query;

    const filter = {};
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'volunteer') {
      filter.$or = [{ status: 'Pending', volunteer: null }, { volunteer: req.user._id }];
    }

    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ title: regex }, { description: regex }, { requiredSkills: regex }] },
      ];
    }

    const allowedSorts = ['createdAt', '-createdAt', 'priority', '-priority', 'updatedAt', '-updatedAt'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [requests, total] = await Promise.all([
      HelpRequest.find(filter)
        .populate('student', 'name email department phone')
        .populate('volunteer', 'name email skills averageRating totalRatings')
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

// @desc    Get logged-in student's own help requests
// @route   GET /api/requests/my-requests
// @access  Private (Student)
const getMyRequests = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { status, category, search, sort = '-createdAt' } = req.query;

    const filter = { student: req.user._id };
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const allowedSorts = ['createdAt', '-createdAt', 'updatedAt', '-updatedAt'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [requests, total, feedbacks] = await Promise.all([
      HelpRequest.find(filter)
        .populate('volunteer', 'name email phone skills averageRating totalRatings availability')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      HelpRequest.countDocuments(filter),
      Feedback.find({ student: req.user._id }).select('request rating comment').lean(),
    ]);

    const feedbackMap = new Map(feedbacks.map((fb) => [String(fb.request), fb]));
    const enrichedRequests = requests.map((item) => ({
      ...item,
      feedback: feedbackMap.get(String(item._id)) || null,
    }));

    const statusCountsAgg = await HelpRequest.aggregate([
      { $match: { student: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const summary = {
      total: 0,
      Pending: 0,
      Accepted: 0,
      'In Progress': 0,
      Completed: 0,
      Cancelled: 0,
    };
    statusCountsAgg.forEach((s) => {
      summary[s._id] = s.count;
      summary.total += s.count;
    });

    res.status(200).json({
      success: true,
      requests: enrichedRequests,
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

// @desc    Get single help request details
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id)
      .populate('student', 'name email phone department')
      .populate('volunteer', 'name email phone department skills availability averageRating totalRatings')
      .populate('statusHistory.updatedBy', 'name role');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Help request not found.',
      });
    }

    const isOwner = String(request.student._id) === String(req.user._id);
    const isAssignedVolunteer = request.volunteer && String(request.volunteer._id) === String(req.user._id);
    const isVolunteerViewingOpen = req.user.role === 'volunteer' && request.status === 'Pending';
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAssignedVolunteer && !isVolunteerViewingOpen && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this help request.',
      });
    }

    const feedback = await Feedback.findOne({ request: request._id })
      .populate('student', 'name')
      .populate('volunteer', 'name');

    res.status(200).json({
      success: true,
      request,
      feedback: feedback || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update or cancel a student's own pending request
// @route   PUT /api/requests/:id
// @access  Private (Student owner or Admin)
const updateRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Help request not found.' });
    }

    const isOwner = String(request.student) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only modify your own help requests.',
      });
    }

    if (request.status !== 'Pending' && !isAdmin) {
      return res.status(400).json({
        success: false,
        message: `Cannot modify or cancel a request that is already "${request.status}".`,
      });
    }

    const {
      title,
      description,
      category,
      priority,
      requiredSkills,
      location,
      preferredDate,
      additionalInstructions,
      status,
      note,
    } = req.body;

    if (status === 'Cancelled') {
      request.status = 'Cancelled';
      request.statusHistory.push({
        status: 'Cancelled',
        note: note || (isAdmin ? 'Cancelled by administrator.' : 'Cancelled by student.'),
        updatedBy: req.user._id,
        updatedAt: new Date(),
      });
    } else {
      if (title !== undefined) request.title = String(title).trim();
      if (description !== undefined) request.description = String(description).trim();
      if (category !== undefined) request.category = category;
      if (priority !== undefined) request.priority = priority;
      if (requiredSkills !== undefined) request.requiredSkills = parseSkills(requiredSkills);
      if (location !== undefined) request.location = String(location).trim();
      if (preferredDate !== undefined) request.preferredDate = preferredDate || null;
      if (additionalInstructions !== undefined) {
        request.additionalInstructions = String(additionalInstructions).trim();
      }
    }

    await request.save();
    await request.populate('student', 'name email department');
    await request.populate('volunteer', 'name email skills averageRating totalRatings');

    res.status(200).json({
      success: true,
      message: status === 'Cancelled' ? 'Help request cancelled.' : 'Help request updated successfully.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a pending/cancelled request (Student owner) or any request (Admin)
// @route   DELETE /api/requests/:id
// @access  Private (Student owner or Admin)
const deleteRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Help request not found.' });
    }

    const isOwner = String(request.student) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this request.',
      });
    }

    if (!isAdmin && !['Pending', 'Cancelled'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only Pending or Cancelled requests can be deleted.',
      });
    }

    await Feedback.deleteMany({ request: request._id });
    await request.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Help request deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  getMyRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
};
