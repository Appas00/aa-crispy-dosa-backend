const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token for user authentication
 * @param {string} id - User ID
 * @returns {string} JWT token
 */
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRE || '30d'
        }
    );
};

/**
 * Generate refresh token (longer expiry)
 * @param {string} id - User ID
 * @returns {string} Refresh token
 */
const generateRefreshToken = (id) => {
    return jwt.sign(
        { id, type: 'refresh' },
        process.env.JWT_SECRET,
        {
            expiresIn: '90d'
        }
    );
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {object} Decoded token payload
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Decode JWT token without verification
 * @param {string} token - JWT token
 * @returns {object} Decoded token payload
 */
const decodeToken = (token) => {
    return jwt.decode(token);
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if expired
 */
const isTokenExpired = (token) => {
    const decoded = decodeToken(token);
    if (!decoded) return true;

    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
};

/**
 * Get remaining time of token in seconds
 * @param {string} token - JWT token
 * @returns {number} Remaining time in seconds
 */
const getTokenRemainingTime = (token) => {
    const decoded = decodeToken(token);
    if (!decoded) return 0;

    const currentTime = Date.now() / 1000;
    return Math.max(0, decoded.exp - currentTime);
};

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyToken,
    decodeToken,
    isTokenExpired,
    getTokenRemainingTime,
};