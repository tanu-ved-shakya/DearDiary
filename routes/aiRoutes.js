const express = require('express');
const router = express.Router();
const {
    aiLimiter
} = require('../src/middleware/rateLimiter');

const aiController = require('../src/controllers/aiController');

// @route   POST /api/ai/chat
// @desc    Chat with the AI companion
// @access  Public
router.post('/chat', aiLimiter, aiController.chat);

module.exports = router;