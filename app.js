require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Trust first reverse proxy (e.g. Render) so rate limiting uses the real client IP
app.set('trust proxy', 1);

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok'
    });
});

// Middleware
app.use(cors());

app.use(express.json({
    limit: '10mb'
}));

app.use(express.urlencoded({
    limit: '10mb',
    extended: true
}));

// Serve static frontend
app.use(
    express.static(
        path.join(__dirname, 'public')
    )
);

// API Routes
app.use(
    '/api/auth',
    require('./routes/authRoutes')
);

app.use(
    '/api/entries',
    require('./routes/entryRoutes')
);

app.use(
    '/api/ai',
    require('./routes/aiRoutes')
);

app.use(
    '/api/diaries',
    require('./routes/diaryRoutes')
);

// Fallback for frontend routes
app.use((req, res) => {
    if (!req.url.startsWith('/api')) {
        return res.sendFile(
            path.join(__dirname, 'public', 'index.html')
        );
    }

    res.status(404).json({
        msg: 'API route not found'
    });
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.message);

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        msg: statusCode === 500
            ? 'Server Error'
            : err.message
    });
});

module.exports = app;
