const aiService = require('../services/aiService');

const chat = async (req, res, next) => {
    try {
        const { messages } = req.body;

        console.log(
            `💬 Chat request received. Messages: ${messages?.length || 0}`
        );

        const response = await aiService.chatWithCompanion(
            messages
        );

        res.json({
            reply: response
        });

    } catch (err) {
        console.error("❌ CRITICAL AI ERROR:");
        console.error("Message:", err.message);

        next(err);
    }
};

module.exports = {
    chat
};