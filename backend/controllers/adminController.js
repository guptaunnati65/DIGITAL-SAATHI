const User = require('../models/User');
const HelpRequest = require('../models/HelpRequest');
const Feedback = require('../models/Feedback');
const { buildPagination, escapeRegex } = require('../utils/validators');
const { recalculateVolunteerRating } = require('./feedbackController');

// @desc    Get admin dashboard statistics, charts data, and recent activities
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalStudents,
      totalVolunteers,
      activeUsers,
      totalRequests,
      statusAgg,
      categoryAgg,
      monthlyAgg,
      ratingAgg,
      recentRequests,
      recentFeedback,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'volunteer' }),
      User.countDocuments({ role: { $ne: 'admin' }, isActive: true }),
      HelpRequest.countDocuments(),
      HelpRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      HelpRequest.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      HelpRequest.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
            totalFeedback: { $sum: 1 },
          },
        },
      ]),
      HelpRequest.find()
        .populate('student', 'name')
        .populate('volunteer', 'name')
        .sort('-updatedAt')
        .limit(8)
        .select('title category status priority student volunteer createdAt updatedAt'),
      Feedback.find()
        .populate('student', 'name')
        .populate('volunteer', 'name')
        .populate('request', 'title')
        .sort('-createdAt')
        .limit(5),
    ]);

    const statusCounts = {
      Pending: 0,
      Accepted: 0,
      'In Progress': 0,
      Completed: 0,
      Cancelled: 0,
    };
    statusAgg.forEach((item) => {
      statusCounts[item._id] = item.count;
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrends = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const match = monthlyAgg.find((m) => m._id.year === year && m._id.month === month);
      monthlyTrends.push({
        label: `${monthNames[month - 1]} ${String(year).slice(-2)}`,
        total: match ? match.total : 0,
        completed: match ? match.completed : 0,
      });
    }

    const requestsByCategory = categoryAgg.map((c) => ({
      category: c._id,
      count: c.count,
    }));

    const completionRate =
      totalRequests > 0 ? Math.round((statusCounts.Completed / totalRequests) * 100) : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStudents,
        totalVolunteers,
        activeUsers,
        totalRequests,
        pendingRequests: statusCounts.Pending,
        acceptedRequests: statusCounts.Accepted,
        inProgressRequests: statusCounts['In Progress'],
        completedRequests: statusCounts.Completed,
        cancelledRequests: statusCounts.Cancelled,
        completionRate,
        totalFeedback: ratingAgg[0]?.totalFeedback || 0,
        averageRating: ratingAgg[0] ? Number(ratingAgg[0].avgRating.toFixed(2)) : 0,
      },
      charts: {
        requestsByCategory,
        statusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
          status,
          count,
        })),
        monthlyTrends,
      },
      recentActivities: recentRequests,
      recentFeedback,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (students / all non-admin or filtered by role)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { role, status, search } = req.query;

    const filter = {};
    if (role && role !== 'All') {
      filter.role = role;
    } else {
      filter.role = { $ne: 'admin' };
    }

    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { department: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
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

// @desc    Get all volunteers with task completion stats
// @route   GET /api/admin/volunteers
// @access  Private (Admin)
const getAllVolunteers = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { status, search } = req.query;

    const filter = { role: 'volunteer' };
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { skills: regex }, { department: regex }];
    }

    const [volunteers, total] = await Promise.all([
      User.find(filter).select('-password').sort('-createdAt').skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const volunteerIds = volunteers.map((v) => v._id);
    const requestStats = await HelpRequest.aggregate([
      { $match: { volunteer: { $in: volunteerIds } } },
      {
        $group: {
          _id: '$volunteer',
          totalAssigned: { $sum: 1 },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map(requestStats.map((s) => [String(s._id), s]));
    const enrichedVolunteers = volunteers.map((v) => ({
      ...v,
      totalAssigned: statsMap.get(String(v._id))?.totalAssigned || 0,
      completedCount: statsMap.get(String(v._id))?.completedCount || 0,
    }));

    res.status(200).json({
      success: true,
      volunteers: enrichedVolunteers,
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

// @desc    Get all help requests (Admin view)
// @route   GET /api/admin/requests
// @access  Private (Admin)
const getAllRequests = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { status, category, priority, search, sort = '-createdAt' } = req.query;

    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;
    if (priority && priority !== 'All') filter.priority = priority;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const allowedSorts = ['createdAt', '-createdAt', 'updatedAt', '-updatedAt'];
    const sortOption = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [requests, total] = await Promise.all([
      HelpRequest.find(filter)
        .populate('student', 'name email department')
        .populate('volunteer', 'name email skills averageRating')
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

// @desc    Get all feedback (Admin view)
// @route   GET /api/admin/feedback
// @access  Private (Admin)
const getAllFeedback = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const { rating } = req.query;

    const filter = {};
    if (rating && rating !== 'All') {
      filter.rating = Number(rating);
    }

    const [feedbacks, total] = await Promise.all([
      Feedback.find(filter)
        .populate('request', 'title category status')
        .populate('student', 'name email')
        .populate('volunteer', 'name email averageRating')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Feedback.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      feedbacks,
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

// @desc    Activate or deactivate a user account
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot change active status of an administrator account.',
      });
    }

    user.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Account ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an inappropriate help request
// @route   DELETE /api/admin/requests/:id
// @access  Private (Admin)
const adminDeleteRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Help request not found.' });
    }

    await Feedback.deleteMany({ request: request._id });
    await request.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Help request removed by administrator.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete inappropriate feedback
// @route   DELETE /api/admin/feedback/:id
// @access  Private (Admin)
const adminDeleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback not found.' });
    }

    const volunteerId = feedback.volunteer;
    await feedback.deleteOne();
    await recalculateVolunteerRating(volunteerId);

    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllVolunteers,
  getAllRequests,
  getAllFeedback,
  toggleUserStatus,
  adminDeleteRequest,
  adminDeleteFeedback,
};
