const { getRedisConnection } = require('./redis');

const CACHE_READ_TIMEOUT_MS = 100;

const getEntriesCacheKey = (userId, page, limit) => {
    return `entries:user:${userId}:page:${page}:limit:${limit}`;
};


const getCachedEntries = async (userId, page, limit) => {
    const redisConnection = getRedisConnection();

    if (!redisConnection || redisConnection.status !== 'ready') {
        return null;
    }

    const key = getEntriesCacheKey(userId, page, limit);
    let timeoutId;

    try {
        const cachedData = await Promise.race([
            redisConnection.get(key),
            new Promise((_, reject) => {
                timeoutId = setTimeout(
                    () => reject(new Error('Redis cache read timed out')),
                    CACHE_READ_TIMEOUT_MS
                );
            })
        ]);

        if (!cachedData) {
            return null;
        }

        return JSON.parse(cachedData);
    } catch (err) {
        console.error(
            '⚠️ Redis GET failed. Falling back to MongoDB:',
            err.message
        );

        return null;
    } finally {
        clearTimeout(timeoutId);
    }
};


const cacheEntries = (userId, page, limit, data) => {
    const redisConnection = getRedisConnection();

    if (!redisConnection || redisConnection.status !== 'ready') {
        return;
    }

    const key = getEntriesCacheKey(userId, page, limit);

    void redisConnection.set(
        key,
        JSON.stringify(data),
        'EX',
        300
    ).then(() => {
        console.log(
            `💾 Cached entries: user=${userId}, page=${page}`
        );
    }).catch((err) => {
        console.error(
            '⚠️ Redis SET failed. Continuing without cache:',
            err.message
        );
    });
};


const invalidateEntriesCache = (userId) => {
    const redisConnection = getRedisConnection();

    if (!redisConnection || redisConnection.status !== 'ready') {
        return;
    }

    const pattern = `entries:user:${userId}:*`;

    void redisConnection.keys(pattern).then((keys) => {
        if (keys.length > 0) {
            return redisConnection.del(...keys).then(() => keys.length);
        }

        return 0;
    }).then((deletedCount) => {
        console.log(
            `🧹 Invalidated ${deletedCount} cache keys for user ${userId}`
        );
    }).catch((err) => {
        console.error(
            '⚠️ Redis invalidation failed. Continuing without cache:',
            err.message
        );
    });
};


module.exports = {
    getCachedEntries,
    cacheEntries,
    invalidateEntriesCache
};
