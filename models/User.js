const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
    },
    email: {
        type: String,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email',
        ],
    },
    role: {
        type: String,
        enum: ['admin', 'staff'],
        default: 'staff',
    },
    name: {
        type: String,
        trim: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    lastLogin: {
        type: Date,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

// Remove duplicate index - keep only one
// userSchema.index({ username: 1 }); // Remove this line if it exists

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match password method
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON response
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

// Create default admin user function
userSchema.statics.createDefaultAdmin = async function (adminId, adminPassword) {
    try {
        const existingAdmin = await this.findOne({ username: adminId.toLowerCase() });
        if (!existingAdmin) {
            const admin = new this({
                username: adminId.toLowerCase(),
                password: adminPassword,
                role: 'admin',
                name: 'Admin User',
                isActive: true,
            });
            await admin.save();
            console.log('✅ Default admin user created');
            return admin;
        }
        console.log('ℹ️ Admin user already exists');
        return existingAdmin;
    } catch (error) {
        console.error('❌ Error creating admin user:', error.message);
    }
};

module.exports = mongoose.model('User', userSchema);