const express = require('express');
const router = express.Router();

const {
    authLimiter
} = require('../src/middleware/rateLimiter');
const authController = require('../src/controllers/authController');
const validate = require('../src/middleware/validate');

const {
    registerSchema,
    loginSchema
} = require('../src/validators/authValidator');


// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
    '/register',
    authLimiter,
    validate(registerSchema),
    authController.register
);


// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post(
    '/login',
    authLimiter,
    validate(loginSchema),
    authController.login
);


module.exports = router;