const mongoose = require('mongoose');
const app = require('./app');
const { isRedisEnabled, closeRedisConnection } = require('./src/config/redis');
const { closeEmotionQueue } = require('./src/queues/emotionQueue');

const {
    PORT,
    MONGO_URI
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

    const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(
            `🚀 Server running on http://0.0.0.0:${PORT}`
        );

        console.log(
            `📂 Serving static files from: ${
                require('path').join(__dirname, 'public')
            }`
        );

        if (isRedisEnabled()) {
            console.log('🔌 Redis enabled (cache & BullMQ queue active)');
        } else {
            console.log('ℹ️ Redis disabled (REDIS_ENABLED !== "true"); running without cache/queue');
        }
    });

    const shutdown = async (signal) => {
        console.log(`\n${signal} received. Shutting down gracefully...`);

        server.close(async () => {
            await closeEmotionQueue();
            await closeRedisConnection();
            await mongoose.disconnect();
            process.exit(0);
        });
    };

    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('SIGINT', () => shutdown('SIGINT'));
};

startServer();
