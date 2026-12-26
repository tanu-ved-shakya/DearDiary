const { Queue } = require('bullmq');
const { isRedisEnabled, getRedisConnection } = require('../config/redis');

let emotionQueue = null;

const getEmotionQueue = () => {
    if (!isRedisEnabled()) {
        return null;
    }

    const redisConnection = getRedisConnection();

    if (!redisConnection) {
        return null;
    }

    if (!emotionQueue) {
        emotionQueue = new Queue('emotion-analysis', {
            connection: redisConnection,
            defaultJobOptions: {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000
                },
                removeOnComplete: 100,
                removeOnFail: 100
            }
        });
    }

    return emotionQueue;
};

const closeEmotionQueue = async () => {
    if (!emotionQueue) {
        return;
    }

    const queue = emotionQueue;
    emotionQueue = null;

    try {
        await queue.close();
    } catch (err) {
        // Ignore close errors during shutdown
    }
};

module.exports = {
    getEmotionQueue,
    closeEmotionQueue
};
