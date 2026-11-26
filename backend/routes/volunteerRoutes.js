const express = require('express');
const {
  getVolunteers,
  getAvailableRequests,
  acceptRequest,
  getVolunteerRequests,
  updateRequestStatus,
} = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getVolunteers);

router.use(protect);
router.get('/available-requests', authorize('volunteer'), getAvailableRequests);
router.post('/accept/:id', authorize('volunteer'), acceptRequest);
router.get('/my-requests', authorize('volunteer'), getVolunteerRequests);
router.put('/update-status/:id', authorize('volunteer'), updateRequestStatus);

module.exports = router;
