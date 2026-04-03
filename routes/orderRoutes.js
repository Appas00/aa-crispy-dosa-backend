const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    getUserOrders,
    deleteOrder,
    getOrderStats,
} = require('../controllers/orderController');

// Public routes (for customers)
router.post('/', createOrder);
router.get('/track/:orderId', getOrderById);

// Protected routes (for admin)
router.get('/', protect, admin, getOrders);
router.get('/stats', protect, admin, getOrderStats);
router.get('/user/:phone', protect, admin, getUserOrders);
router.put('/:orderId/status', protect, admin, updateOrderStatus);
router.delete('/:orderId', protect, admin, deleteOrder);

module.exports = router;