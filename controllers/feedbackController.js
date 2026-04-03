const Feedback = require('../models/Feedback');

// Submit new feedback
const submitFeedback = async (req, res) => {
    try {
        const { customerName, rating, message } = req.body;

        if (!customerName || !rating || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields',
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5',
            });
        }

        const feedback = await Feedback.create({
            customerName: customerName.trim(),
            rating,
            message: message.trim(),
            isApproved: false,
        });

        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully!',
            data: feedback,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get approved feedbacks
const getApprovedFeedbacks = async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ isApproved: true })
            .sort({ createdAt: -1 })
            .limit(10);

        const total = await Feedback.countDocuments({ isApproved: true });

        const avgRating = await Feedback.aggregate([
            { $match: { isApproved: true } },
            { $group: { _id: null, average: { $avg: '$rating' } } }
        ]);

        res.status(200).json({
            success: true,
            data: feedbacks,
            stats: {
                averageRating: avgRating[0]?.average || 0,
                totalFeedbacks: total,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all feedbacks (Admin only)
const getAllFeedbacks = async (req, res) => {
    try {
        const feedbacks = await Feedback.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: feedbacks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Approve feedback (Admin only)
const approveFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found',
            });
        }

        feedback.isApproved = true;
        await feedback.save();

        res.status(200).json({
            success: true,
            message: 'Feedback approved successfully',
            data: feedback,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete feedback (Admin only)
const deleteFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found',
            });
        }

        await feedback.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Feedback deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get feedback stats (Admin only)
const getFeedbackStats = async (req, res) => {
    try {
        const total = await Feedback.countDocuments();
        const pending = await Feedback.countDocuments({ isApproved: false });
        const approved = await Feedback.countDocuments({ isApproved: true });

        const avgRating = await Feedback.aggregate([
            { $match: { isApproved: true } },
            { $group: { _id: null, average: { $avg: '$rating' } } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                total,
                pending,
                approved,
                averageRating: avgRating[0]?.average || 0,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    submitFeedback,
    getApprovedFeedbacks,
    getAllFeedbacks,
    approveFeedback,
    deleteFeedback,
    getFeedbackStats,
};