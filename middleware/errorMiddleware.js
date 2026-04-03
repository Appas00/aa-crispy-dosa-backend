// Error handling middleware
const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    // Mongoose duplicate key error (11000)
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyPattern)[0];
        message = `${field} already exists. Please use a different ${field}.`;
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400;
        const errors = Object.values(err.errors).map(val => val.message);
        message = errors.join(', ');
    }

    // Mongoose Cast error (invalid ObjectId)
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token. Please login again.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired. Please login again.';
    }

    res.status(statusCode).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : null,
        // Include error details only in development
        ...(process.env.NODE_ENV === 'development' && { error: err }),
    });
};

// Not found middleware - 404 for undefined routes
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

// Rate limiting middleware (simple implementation)
const rateLimiter = (() => {
    const requests = new Map();

    return (req, res, next) => {
        const ip = req.ip || req.connection.remoteAddress;
        const now = Date.now();
        const windowMs = 60 * 1000; // 1 minute
        const maxRequests = 60; // 60 requests per minute

        if (!requests.has(ip)) {
            requests.set(ip, []);
        }

        const timestamps = requests.get(ip).filter(t => now - t < windowMs);

        if (timestamps.length >= maxRequests) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again later.',
            });
        }

        timestamps.push(now);
        requests.set(ip, timestamps);
        next();
    };
})();

// Request logger middleware (for development)
const requestLogger = (req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(`${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
    }
    next();
};

// Response time middleware
const responseTime = (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        if (process.env.NODE_ENV === 'development') {
            console.log(`Response time: ${duration}ms - ${req.method} ${req.originalUrl}`);
        }
    });
    next();
};

// Sanitize request body (remove dangerous characters)
const sanitizeBody = (req, res, next) => {
    if (req.body) {
        const sanitize = (obj) => {
            for (let key in obj) {
                if (typeof obj[key] === 'string') {
                    // Remove potential script tags and dangerous characters
                    obj[key] = obj[key]
                        .replace(/<script[^>]*>.*?<\/script>/gi, '')
                        .replace(/[<>]/g, '');
                } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                    sanitize(obj[key]);
                }
            }
        };
        sanitize(req.body);
    }
    next();
};

module.exports = {
    errorHandler,
    notFound,
    rateLimiter,
    requestLogger,
    responseTime,
    sanitizeBody,
};