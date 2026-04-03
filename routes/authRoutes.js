const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
    loginAdmin,
    verifyToken,
    changePassword,
    getAdminProfile,
    logoutAdmin,
} = require('../controllers/authController');

// Public routes
router.post('/login', loginAdmin);
router.post('/verify', verifyToken);

// Protected routes
router.get('/profile', protect, admin, getAdminProfile);
router.put('/change-password', protect, admin, changePassword);
router.post('/logout', protect, logoutAdmin);

module.exports = router;