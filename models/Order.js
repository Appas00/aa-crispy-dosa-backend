const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    id: {
        type: String,  // Changed from Number to String
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
    image: {
        type: String,
        default: '',
    },
    type: {
        type: String,
        enum: ['veg', 'non-veg'],
        default: 'veg',
    },
});

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true,
    },
    items: [orderItemSchema],
    customer: {
        name: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
        },
        address: {
            type: String,
            required: [true, 'Delivery address is required'],
        },
        landmark: {
            type: String,
            default: '',
        },
        paymentMethod: {
            type: String,
            enum: ['cod', 'online'],
            default: 'cod',
        },
    },
    location: {
        lat: {
            type: Number,
        },
        lng: {
            type: Number,
        },
        accuracy: {
            type: Number,
        },
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
    deliveryFee: {
        type: Number,
        default: 40,
        min: 0,
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
        default: 'pending',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

// Update the updatedAt field on save
orderSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Virtual for formatted date
orderSchema.virtual('formattedDate').get(function () {
    return this.createdAt.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
});

module.exports = mongoose.model('Order', orderSchema);