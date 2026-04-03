const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
    getDosas,
    getDosaById,
    createDosa,
    updateDosa,
    deleteDosa,
    getAvailableDosas,
    getDosasByType,
} = require('../controllers/dosaController');

// Public routes
router.get('/', getDosas);
router.get('/available', getAvailableDosas);
router.get('/type/:type', getDosasByType);
router.get('/:id', getDosaById);

// Admin only routes
router.post('/', protect, admin, createDosa);
router.put('/:id', protect, admin, updateDosa);
router.delete('/:id', protect, admin, deleteDosa);

module.exports = router;