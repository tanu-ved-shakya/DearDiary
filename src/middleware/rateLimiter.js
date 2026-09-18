const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        msg: 'Too many authentication attempts. Please try again later.'
    }
});

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        msg: 'Too many AI requests. Please try again later.'
    }
});

module.exports = {
    authLimiter,
    aiLimiter
};