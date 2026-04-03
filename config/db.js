const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB Connected Successfully!`);
        console.log(`📦 Database: ${conn.connection.name}`);
        console.log(`🔗 Host: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        console.error(`Please check your MONGODB_URI in .env file`);
        process.exit(1);
    }
};

module.exports = connectDB;