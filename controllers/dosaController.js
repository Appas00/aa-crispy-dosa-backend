const Dosa = require('../models/Dosa');

// @desc    Get all dosas
// @route   GET /api/dosa
// @access  Public
const getDosas = async (req, res) => {
    try {
        const dosas = await Dosa.find({}).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: dosas.length,
            data: dosas,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Get single dosa by ID
// @route   GET /api/dosa/:id
// @access  Public
const getDosaById = async (req, res) => {
    try {
        const dosa = await Dosa.findById(req.params.id);

        if (!dosa) {
            return res.status(404).json({
                success: false,
                message: 'Dosa not found',
            });
        }

        res.status(200).json({
            success: true,
            data: dosa,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Get available dosas only
// @route   GET /api/dosa/available
// @access  Public
const getAvailableDosas = async (req, res) => {
    try {
        const dosas = await Dosa.find({ isAvailable: true }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: dosas.length,
            data: dosas,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Get dosas by type (veg/non-veg)
// @route   GET /api/dosa/type/:type
// @access  Public
const getDosasByType = async (req, res) => {
    try {
        const { type } = req.params;

        if (!['veg', 'non-veg'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid type. Must be "veg" or "non-veg"',
            });
        }

        const dosas = await Dosa.find({ type, isAvailable: true });
        res.status(200).json({
            success: true,
            count: dosas.length,
            data: dosas,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Create new dosa
// @route   POST /api/dosa
// @access  Private/Admin
const createDosa = async (req, res) => {
    try {
        const { name, price, image, description, type, category } = req.body;

        // Check if dosa already exists
        const existingDosa = await Dosa.findOne({ name });
        if (existingDosa) {
            return res.status(400).json({
                success: false,
                message: 'Dosa with this name already exists',
            });
        }

        const dosa = await Dosa.create({
            name,
            price,
            image,
            description,
            type,
            category: category || 'Signature Dosa',
        });

        res.status(201).json({
            success: true,
            data: dosa,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Update dosa
// @route   PUT /api/dosa/:id
// @access  Private/Admin
const updateDosa = async (req, res) => {
    try {
        let dosa = await Dosa.findById(req.params.id);

        if (!dosa) {
            return res.status(404).json({
                success: false,
                message: 'Dosa not found',
            });
        }

        dosa = await Dosa.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: dosa,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Delete dosa
// @route   DELETE /api/dosa/:id
// @access  Private/Admin
const deleteDosa = async (req, res) => {
    try {
        const dosa = await Dosa.findById(req.params.id);

        if (!dosa) {
            return res.status(404).json({
                success: false,
                message: 'Dosa not found',
            });
        }

        await dosa.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Dosa deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getDosas,
    getDosaById,
    createDosa,
    updateDosa,
    deleteDosa,
    getAvailableDosas,
    getDosasByType,
};