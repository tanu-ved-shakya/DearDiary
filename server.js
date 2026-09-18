const mongoose = require('mongoose');
const app = require('./app');

require('./src/config/redis');

const {
    PORT,
    MONGO_URI,
    GEMINI_API_KEY
} = require('./src/config/env');

const connectDB = async () => {
    try {
        const connString = MONGO_URI;

        await mongoose.connect(connString);

        console.log(
            `✅ MongoDB Connected Successfully: ${
                connString.includes('mongodb+srv')
                    ? 'Atlas Cloud'
                    : 'Local'
            }`
        );

    } catch (err) {
        console.error(
            '❌ MongoDB Connection Error:',
            err.message
        );

        if (
            process.env.MONGO_URI &&
            process.env.MONGO_URI.includes('mongodb+srv')
        ) {
            console.log('\n⚠️ ATLAS CONNECTION FAILED:');
            console.log(
                '1. Check IP whitelist in Atlas Network Access.'
            );
            console.log(
                '2. Check MongoDB credentials.'
            );
            console.log(
                '3. Check whether the cluster is running.\n'
            );
        } else {
            console.log('\n⚠️ LOCAL CONNECTION FAILED:');
            console.log(
                '1. Ensure MongoDB is running locally.'
            );
            console.log(
                '2. Check the connection string.\n'
            );
        }

        process.exit(1);
    }
};

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(
            `🚀 Server running on http://localhost:${PORT}`
        );

        console.log(
            `📂 Serving static files from: ${
                require('path').join(__dirname, 'public')
            }`
        );

        if (!process.env.GEMINI_API_KEY) {
            console.warn(
                '⚠️ GEMINI_API_KEY not found in .env file.'
            );
        } else {
            console.log(
                '✅ GEMINI_API_KEY found and loaded.'
            );
        }
    });
};

startServer();