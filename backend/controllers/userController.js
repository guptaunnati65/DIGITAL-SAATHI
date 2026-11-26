const User = require('../models/User');
const HelpRequest = require('../models/HelpRequest');
const { parseSkills } = require('../utils/validators');
const { sanitizeUser } = require('./authController');

// @desc    Get current user profile with activity summary
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let stats = {};
    if (user.role === 'student') {
      const [total, pending, completed] = await Promise.all([
        HelpRequest.countDocuments({ student: user._id }),
        HelpRequest.countDocuments({ student: user._id, status: 'Pending' }),
        HelpRequest.countDocuments({ student: user._id, status: 'Completed' }),
      ]);
      stats = { totalRequests: total, pendingRequests: pending, completedRequests: completed };
    } else if (user.role === 'volunteer') {
      const [accepted, inProgress, completed] = await Promise.all([
        HelpRequest.countDocuments({ volunteer: user._id, status: 'Accepted' }),
        HelpRequest.countDocuments({ volunteer: user._id, status: 'In Progress' }),
        HelpRequest.countDocuments({ volunteer: user._id, status: 'Completed' }),
      ]);
      stats = { acceptedRequests: accepted, inProgressRequests: inProgress, completedRequests: completed };
    }

    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { name, phone, department, bio, profileImage, skills, availability, currentPassword, newPassword } =
      req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
      }
      user.name = trimmedName;
    }

    if (phone !== undefined) user.phone = String(phone).trim();
    if (department !== undefined) user.department = String(department).trim();
    if (bio !== undefined) user.bio = String(bio).trim();
    if (profileImage !== undefined) user.profileImage = String(profileImage).trim();
    if (skills !== undefined) user.skills = parseSkills(skills);
    if (availability !== undefined) user.availability = String(availability).trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please provide your current password to set a new password.',
        });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (String(newPassword).length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
