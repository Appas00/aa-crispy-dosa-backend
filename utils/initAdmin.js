const User = require('../models/User');

const initAdmin = async () => {
    try {
        const adminId = process.env.ADMIN_ID || 'Appas';
        const adminPassword = process.env.ADMIN_PASSWORD || 'murugansujatha@01';

        await User.createDefaultAdmin(adminId, adminPassword);
    } catch (error) {
        console.error('Admin initialization error:', error.message);
    }
};

module.exports = initAdmin;