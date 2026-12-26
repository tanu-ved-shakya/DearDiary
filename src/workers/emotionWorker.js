const { Worker } = require('bullmq');
const mongoose = require('mongoose');

const { MONGO_URI } = require('../config/env');
const {
    isRedisEnabled,
    createRedisConnection
} = require('../config/redis');
const { getEmotionTags } = require('../services/aiService');
const entryRepository = require('../repositories/entryRepository');

let worker;
let workerRedisConnection = null;
let shuttingDown = false;

const processEmotionJob = async (job) => {
    const { entryId, content } = job.data;

    console.log(`🤖 Processing emotion analysis for entry: ${entryId}`);

    const emotionTags = await getEmotionTags(content);

    await entryRepository.updateEmotionTags(
        entryId,
        emotionTags
    );

    console.log(
        `✅ Emotion analysis completed for ${entryId}:`,
        emotionTags
    );

    return {
        entryId,
        emotionTags
    };
};

const startWorker = async () => {
    if (!isRedisEnabled()) {
        console.log('ℹ️ Redis is disabled (REDIS_ENABLED !== "true"). Emotion worker will not start.');
        process.exit(0);
    }

    try {
        await mongoose.connect(MONGO_URI);

        console.log('✅ Worker connected to MongoDB');

        workerRedisConnection = createRedisConnection({
            maxRetriesPerRequest: null,
            enableOfflineQueue: true
        });

        worker = new Worker(
            'emotion-analysis',
            processEmotionJob,
            {
                connection: workerRedisConnection
            }
        );

        worker.on('completed', (job) => {
            console.log(`✅ Job completed: ${job.id}`);
        });

        worker.on('failed', (job, err) => {
            console.error(
                `❌ Job failed: ${job?.id}`,
                err.message
            );
        });

        worker.on('error', (err) => {
            console.error(
                '❌ Worker error:',
                err.message
            );
        });

        console.log('🚀 Emotion Worker is running');

    } catch (err) {
        console.error(
            '❌ Worker startup error:',
            err.message
        );

        process.exit(1);
    }
};

const shutdown = async (signal) => {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;
    console.log(`\n${signal} received. Shutting down worker gracefully...`);

    try {
        if (worker) {
            await worker.close();
        }

        await mongoose.disconnect();

        if (workerRedisConnection) {
            await workerRedisConnection.quit();
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Worker shutdown error:', err.message);
        process.exit(1);
    }
};

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

startWorker();
