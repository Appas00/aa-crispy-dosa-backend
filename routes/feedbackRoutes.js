const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
    submitFeedback,
    getApprovedFeedbacks,
    getAllFeedbacks,
    approveFeedback,
    deleteFeedback,
    getFeedbackStats,
} = require('../controllers/feedbackController');

// Public routes
router.post('/', submitFeedback);
router.get('/approved', getApprovedFeedbacks);

// Admin only routes
router.get('/admin', protect, admin, getAllFeedbacks);
router.get('/stats', protect, admin, getFeedbackStats);
router.put('/:id/approve', protect, admin, approveFeedback);
router.delete('/:id', protect, admin, deleteFeedback);

module.exports = router;