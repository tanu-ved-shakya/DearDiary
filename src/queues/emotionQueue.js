const { Queue } = require('bullmq');
const redisConnection = require('../config/redis');

const emotionQueue = new Queue('emotion-analysis', {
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

module.exports = emotionQueue;