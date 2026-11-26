const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  getAllVolunteers,
  getAllRequests,
  getAllFeedback,
  toggleUserStatus,
  adminDeleteRequest,
  adminDeleteFeedback,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/volunteers', getAllVolunteers);
router.get('/requests', getAllRequests);
router.get('/feedback', getAllFeedback);
router.put('/users/:id/status', toggleUserStatus);
router.delete('/requests/:id', adminDeleteRequest);
router.delete('/feedback/:id', adminDeleteFeedback);

module.exports = router;
