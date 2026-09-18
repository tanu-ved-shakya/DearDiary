const { GoogleGenerativeAI } = require('@google/generative-ai');
const { GEMINI_API_KEY } = require('../config/env');

let genAI = null;

// Initialize Gemini only when needed
const initAI = () => {
    if (!genAI) {
        try {
            genAI = new GoogleGenerativeAI(
                GEMINI_API_KEY
            );

            console.log("✨ Gemini AI Initialized Successfully");
        } catch (err) {
            console.error("❌ AI Initialization Error:", err);
        }
    }

    return genAI;
};


// Chat with AI Companion
const chatWithCompanion = async (messages) => {
    const aiInstance = initAI();

    if (!aiInstance) {
        const error = new Error(
            "AI service is currently unavailable"
        );

        error.statusCode = 503;
        throw error;
    }

    if (!messages || messages.length === 0) {
        const error = new Error("No messages provided");

        error.statusCode = 400;
        throw error;
    }

    const model = aiInstance.getGenerativeModel({
        model: 'gemini-flash-latest',

        systemInstruction: {
            parts: [{
                text:
                    "You are a gentle, empathetic, and calming companion cat for the DearDiary journaling app. " +
                    "Your goal is to listen and provide emotional support. You are an AI companion. " +
                    "Keep responses VERY SHORT and CONCISE (usually 1-2 sentences). " +
                    "Maintain a sweet, warm, and deeply supportive tone, but never write long paragraphs."
            }]
        }
    });

    // Prepare history for Gemini format
    const history = messages.slice(0, -1).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
    }));

    const lastMessage = messages[messages.length - 1];

    console.log("📨 Sending to Gemini...");

    const chat = model.startChat({
        history
    });

    const result = await chat.sendMessage(
        lastMessage.content
    );

    const response = await result.response;
    const responseText = response.text();

    console.log(
        "📩 Received from Gemini:",
        responseText.substring(0, 50) + "..."
    );

    return responseText;
};


// Generate emotion tags for diary entry
const getEmotionTags = async (content) => {
    try {
        const ai = initAI();

        if (!ai) {
            throw new Error('AI service unavailable');
        }

        const model = ai.getGenerativeModel({
            model: 'gemini-flash-latest'
        });

        const result = await model.generateContent(`
            Analyze the following journal entry and return
            up to 3 short emotion tags.

            Return only the emotion tags separated by commas.

            Journal entry:
            ${content}
        `);

        const text = result.response.text();

        return text
            .split(',')
            .map(tag => tag.trim())
            .filter(Boolean)
            .slice(0, 3);

    } catch (err) {
        console.error('❌ Emotion analysis failed:', err.message);

        throw err;
    }
};

module.exports = {
    chatWithCompanion,
    getEmotionTags
};