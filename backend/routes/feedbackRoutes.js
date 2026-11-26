const express = require('express');
const {
  submitFeedback,
  getMyFeedback,
  getVolunteerFeedback,
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), submitFeedback);
router.get('/my-feedback', getMyFeedback);
router.get('/volunteer/:id', getVolunteerFeedback);

module.exports = router;
