const redisConnection = require('./redis');

const getEntriesCacheKey = (userId, page, limit) => {
    return `entries:user:${userId}:page:${page}:limit:${limit}`;
};


const getCachedEntries = async (userId, page, limit) => {
    const key = getEntriesCacheKey(userId, page, limit);

    try {
        const cachedData = await redisConnection.get(key);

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
    }
};


const cacheEntries = async (userId, page, limit, data) => {
    const key = getEntriesCacheKey(userId, page, limit);

    try {
        await redisConnection.set(
            key,
            JSON.stringify(data),
            'EX',
            300
        );

        console.log(
            `💾 Cached entries: user=${userId}, page=${page}`
        );

    } catch (err) {
        console.error(
            '⚠️ Redis SET failed. Continuing without cache:',
            err.message
        );
    }
};


const invalidateEntriesCache = async (userId) => {
    const pattern = `entries:user:${userId}:*`;

    try {
        const keys = await redisConnection.keys(pattern);

        if (keys.length > 0) {
            await redisConnection.del(...keys);
        }

        console.log(
            `🧹 Invalidated ${keys.length} cache keys for user ${userId}`
        );

    } catch (err) {
        console.error(
            '⚠️ Redis invalidation failed. Continuing without cache:',
            err.message
        );
    }
};


module.exports = {
    getCachedEntries,
    cacheEntries,
    invalidateEntriesCache
};