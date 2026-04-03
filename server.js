const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const initAdmin = require('./utils/initAdmin');
const { notFound, errorHandler, requestLogger, rateLimiter, responseTime, sanitizeBody } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize admin user
initAdmin();

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS configuration
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom middleware
app.use(requestLogger);
app.use(responseTime);
app.use(rateLimiter);
app.use(sanitizeBody);

// Static files (for uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================
// HEALTH CHECK ROUTE
// ============================================
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
    });
});

// ============================================
// ROOT ROUTE
// ============================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'AA Crispy Dosa API Server',
        status: 'Running',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        endpoints: {
            health: '/health',
            dosa: {
                base: '/api/dosa',
                available: '/api/dosa/available',
                byType: '/api/dosa/type/:type',
                byId: '/api/dosa/:id',
            },
            orders: {
                base: '/api/orders',
                track: '/api/orders/track/:orderId',
                status: '/api/orders/:orderId/status',
                user: '/api/orders/user/:phone',
                stats: '/api/orders/stats',
            },
            auth: {
                login: '/api/auth/login',
                verify: '/api/auth/verify',
                profile: '/api/auth/profile',
                changePassword: '/api/auth/change-password',
                logout: '/api/auth/logout',
            },
            feedback: {
                submit: '/api/feedback',
                approved: '/api/feedback/approved',
                admin: '/api/feedback/admin',
                stats: '/api/feedback/stats',
            },
        },
    });
});

// ============================================
// IMPORT ROUTES
// ============================================
const dosaRoutes = require('./routes/dosaRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

// ============================================
// USE ROUTES
// ============================================
app.use('/api/dosa', dosaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);

// ============================================
// TEST ROUTE FOR FEEDBACK (Direct)
// ============================================
app.post('/api/feedback-test', (req, res) => {
    console.log('Test feedback route hit:', req.body);
    res.json({
        success: true,
        message: 'Test feedback route is working!',
        received: req.body
    });
});

// ============================================
// ERROR HANDLING MIDDLEWARE (Must be last)
// ============================================
app.use(notFound);
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║     🍽️  AA CRISPY DOSA BACKEND SERVER  🍽️               ║
║                                                          ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║   🚀 Server: http://localhost:${PORT}                      ║
║   🌍 Environment: ${process.env.NODE_ENV || 'development'}                    ║
║   📦 Database: MongoDB                                   ║
║                                                          ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║   📋 Available Endpoints:                                ║
║                                                          ║
║   🍽️  DOSA ROUTES:                                       ║
║      GET    /api/dosa           - Get all dosas         ║
║      GET    /api/dosa/available - Get available dosas   ║
║      GET    /api/dosa/type/:type - Get by type          ║
║      GET    /api/dosa/:id       - Get single dosa       ║
║      POST   /api/dosa           - Create dosa (Admin)   ║
║      PUT    /api/dosa/:id       - Update dosa (Admin)   ║
║      DELETE /api/dosa/:id       - Delete dosa (Admin)   ║
║                                                          ║
║   📦 ORDER ROUTES:                                       ║
║      GET    /api/orders         - Get all orders (Admin)║
║      GET    /api/orders/stats   - Get order stats (Admin)║
║      GET    /api/orders/track/:id - Track order         ║
║      GET    /api/orders/user/:phone - Get by phone      ║
║      POST   /api/orders         - Create order          ║
║      PUT    /api/orders/:id/status - Update status      ║
║      DELETE /api/orders/:id     - Delete order (Admin)  ║
║                                                          ║
║   🔐 AUTH ROUTES:                                        ║
║      POST   /api/auth/login     - Admin login           ║
║      POST   /api/auth/verify    - Verify token          ║
║      GET    /api/auth/profile   - Get profile (Admin)   ║
║      PUT    /api/auth/change-password - Change password ║
║      POST   /api/auth/logout    - Logout                ║
║                                                          ║
║   💬 FEEDBACK ROUTES:                                    ║
║      POST   /api/feedback       - Submit feedback       ║
║      GET    /api/feedback/approved - Get approved       ║
║      GET    /api/feedback/admin - Get all (Admin)       ║
║      GET    /api/feedback/stats - Get stats (Admin)     ║
║      PUT    /api/feedback/:id/approve - Approve (Admin) ║
║      DELETE /api/feedback/:id   - Delete (Admin)        ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
    `);
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================
const gracefulShutdown = () => {
    console.log('\n📴 Received shutdown signal. Closing server gracefully...');

    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });

    setTimeout(() => {
        console.error('⚠️ Could not close connections in time, forcing shutdown');
        process.exit(1);
    }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    gracefulShutdown();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;