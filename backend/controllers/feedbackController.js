const Feedback = require('../models/Feedback');
const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');
const { buildPagination } = require('../utils/validators');

const recalculateVolunteerRating = async (volunteerId) => {
  const stats = await Feedback.aggregate([
    { $match: { volunteer: volunteerId } },
    {
      $group: {
        _id: '$volunteer',
        averageRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(volunteerId, {
      averageRating: Number(stats[0].averageRating.toFixed(2)),
      totalRatings: stats[0].totalRatings,
    });
  } else {
    await User.findByIdAndUpdate(volunteerId, {
      averageRating: 0,
      totalRatings: 0,
    });
  }
};

// @desc    Submit feedback for a completed help request
// @route   POST /api/feedback
// @access  Private (Student)
const submitFeedback = async (req, res, next) => {
  try {
    const { requestId, request: reqBodyId, rating, comment } = req.body;
    const targetRequestId = requestId || reqBodyId;

    if (!targetRequestId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Request ID, rating (1-5), and comment are required.',
      });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5.',
      });
    }

    const helpRequest = await HelpRequest.findById(targetRequestId);
    if (!helpRequest) {
      return res.status(404).json({
        success: false,
        message: 'Help request not found.',
      });
    }

    if (String(helpRequest.student) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only submit feedback for your own help requests.',
      });
    }

    if (helpRequest.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted after the request is marked Completed.',
      });
    }

    if (!helpRequest.volunteer) {
      return res.status(400).json({
        success: false,
        message: 'Cannot submit feedback because no volunteer was assigned.',
      });
    }

    const existingFeedback = await Feedback.findOne({ request: helpRequest._id });
    if (existingFeedback) {
      return res.status(409).json({
        success: false,
        message: 'Feedback has already been submitted for this request.',
      });
    }

    const feedback = await Feedback.create({
      request: helpRequest._id,
      student: req.user._id,
      volunteer: helpRequest.volunteer,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    await recalculateVolunteerRating(helpRequest.volunteer);

    const populated = await Feedback.findById(feedback._id)
      .populate('request', 'title category completedAt')
      .populate('student', 'name department')
      .populate('volunteer', 'name department averageRating totalRatings');

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been submitted.',
      feedback: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feedback for current logged-in user (submitted if student, received if volunteer)
// @route   GET /api/feedback/my-feedback
// @access  Private
const getMyFeedback = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);

    const filter = {};
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'volunteer') {
      filter.volunteer = req.user._id;
    }

    const [feedbacks, total] = await Promise.all([
      Feedback.find(filter)
        .populate('request', 'title category status completedAt')
        .populate('student', 'name department')
        .populate('volunteer', 'name department averageRating totalRatings')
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

// @desc    Get public feedback and rating summary for a volunteer
// @route   GET /api/feedback/volunteer/:id
// @access  Private
const getVolunteerFeedback = async (req, res, next) => {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const volunteer = await User.findOne({ _id: req.params.id, role: 'volunteer' }).select(
      'name department skills averageRating totalRatings'
    );

    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    const [feedbacks, total] = await Promise.all([
      Feedback.find({ volunteer: req.params.id })
        .populate('request', 'title category completedAt')
        .populate('student', 'name department')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Feedback.countDocuments({ volunteer: req.params.id }),
    ]);

    res.status(200).json({
      success: true,
      volunteer,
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

module.exports = {
  submitFeedback,
  getMyFeedback,
  getVolunteerFeedback,
  recalculateVolunteerRating,
};
