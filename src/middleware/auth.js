const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
}

const auth = (req, res, next) => {
    const token =
        req.header('x-auth-token') ||
        req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({
            msg: 'No token, authorization denied'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = decoded.user;

        next();
    } catch (err) {
        return res.status(401).json({
            msg: 'Token is not valid'
        });
    }
};

module.exports = auth;