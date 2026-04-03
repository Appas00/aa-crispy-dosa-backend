const mongoose = require('mongoose');

const dosaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a dosa name'],
        trim: true,
        unique: true,
    },
    price: {
        type: Number,
        required: [true, 'Please add a price'],
        min: [0, 'Price cannot be negative'],
    },
    image: {
        type: String,
        required: [true, 'Please add an image URL'],
        default: '/images/default-dosa.png',
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [200, 'Description cannot be more than 200 characters'],
    },
    type: {
        type: String,
        enum: ['veg', 'non-veg'],
        required: true,
        default: 'veg',
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
    category: {
        type: String,
        default: 'Signature Dosa',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

// Only keep one index definition - remove the duplicate
// Remove the individual index: true from fields above
dosaSchema.index({ name: 1 });
dosaSchema.index({ type: 1 });
dosaSchema.index({ isAvailable: 1 });

module.exports = mongoose.model('Dosa', dosaSchema);