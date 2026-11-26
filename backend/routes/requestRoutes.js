const express = require('express');
const {
  createRequest,
  getRequests,
  getMyRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), createRequest);
router.get('/', getRequests);
router.get('/my-requests', authorize('student'), getMyRequests);
router.get('/:id', getRequestById);
router.put('/:id', authorize('student', 'admin'), updateRequest);
router.delete('/:id', authorize('student', 'admin'), deleteRequest);

module.exports = router;
