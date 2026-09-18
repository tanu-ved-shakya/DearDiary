const IORedis = require('ioredis');

const redisConnection = new IORedis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,

    maxRetriesPerRequest: 1,

    retryStrategy: (times) => {
        // Retry every 5 seconds
        return 5000;
    },

    enableOfflineQueue: false
});

redisConnection.on('connect', () => {
    console.log('✅ Redis Connected');
});

redisConnection.on('ready', () => {
    console.log('🚀 Redis Ready');
});

redisConnection.on('error', (err) => {
    console.error('⚠️ Redis unavailable:', err.message);
});

redisConnection.on('close', () => {
    console.log('⚠️ Redis connection closed');
});

module.exports = redisConnection;