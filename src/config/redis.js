const IORedis = require('ioredis');

const isRedisEnabled = () => process.env.REDIS_ENABLED === 'true';

const createRedisConnection = (overrides = {}) => {
    const redisUrl = process.env.REDIS_URL;

    const redisOptions = {
        maxRetriesPerRequest: 1,
        retryStrategy: () => 5000,
        enableOfflineQueue: false,
        ...overrides
    };

    if (
        process.env.REDIS_TLS === 'true' &&
        !redisUrl?.startsWith('rediss://')
    ) {
        redisOptions.tls = {};
    }

    const connection = redisUrl
        ? new IORedis(redisUrl, redisOptions)
        : new IORedis({
            ...redisOptions,
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: process.env.REDIS_PORT || 6379,
            username: process.env.REDIS_USERNAME || undefined,
            password: process.env.REDIS_PASSWORD || undefined
        });

    connection.on('connect', () => {
        console.log('✅ Redis Connected');
    });

    connection.on('ready', () => {
        console.log('🚀 Redis Ready');
    });

    connection.on('error', (err) => {
        console.error('⚠️ Redis unavailable:', err.message);
    });

    connection.on('close', () => {
        console.log('⚠️ Redis connection closed');
    });

    return connection;
};

let redisConnection = null;

const getRedisConnection = () => {
    if (!isRedisEnabled()) {
        return null;
    }

    if (!redisConnection) {
        redisConnection = createRedisConnection();
    }

    return redisConnection;
};

const closeRedisConnection = async () => {
    if (!redisConnection) {
        return;
    }

    const connection = redisConnection;
    redisConnection = null;

    try {
        await connection.quit();
    } catch (err) {
        connection.disconnect();
    }
};

module.exports = {
    isRedisEnabled,
    getRedisConnection,
    createRedisConnection,
    closeRedisConnection
};
