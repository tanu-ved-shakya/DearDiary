const { Worker } = require('bullmq');
const mongoose = require('mongoose');

const redisConnection = require('../config/redis');
const { getEmotionTags } = require('../services/aiService');
const entryRepository = require('../repositories/entryRepository');
const { MONGO_URI } = require('../config/env');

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
    try {
        await mongoose.connect(MONGO_URI);

        console.log('✅ Worker connected to MongoDB');

        const worker = new Worker(
            'emotion-analysis',
            processEmotionJob,
            {
                connection: redisConnection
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

startWorker();