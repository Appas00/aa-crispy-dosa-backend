const mongoose = require('mongoose');

// Use the SRV connection string (original format)
const MONGODB_URI = 'mongodb+srv://appasm321_db_user:murugansujatha%4001@cluster0.rinh1uz.mongodb.net/aa_crispy_dosa?retryWrites=true&w=majority';

console.log('🔍 Testing MongoDB Atlas Connection with SRV...');
console.log('📡 Using SRV connection string\n');

async function testConnection() {
    try {
        console.log('⏳ Connecting to MongoDB Atlas...');

        const conn = await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 30000,
            connectTimeoutMS: 30000,
        });

        console.log('✅ Connected successfully!');
        console.log(`📦 Database: ${conn.connection.name}`);
        console.log(`🔗 Host: ${conn.connection.host}`);

        await mongoose.connection.close();
        console.log('✅ Connection closed');

    } catch (error) {
        console.error('❌ Connection failed:', error.message);
    }
}

testConnection();