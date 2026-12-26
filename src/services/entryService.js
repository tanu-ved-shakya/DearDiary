
const entryRepository = require('../repositories/entryRepository');
const { getEmotionQueue } = require('../queues/emotionQueue');
const { isRedisEnabled, getRedisConnection } = require('../config/redis');

const {
    getCachedEntries,
    cacheEntries,
    invalidateEntriesCache
} = require('../config/cache');

const queueEmotionAnalysis = (entryId, content) => {
    if (!isRedisEnabled()) {
        return;
    }

    const redisConnection = getRedisConnection();
    const emotionQueue = getEmotionQueue();

    if (!redisConnection || !emotionQueue || redisConnection.status !== 'ready') {
        console.warn(
            `⚠️ Redis unavailable; emotion analysis skipped for entry: ${entryId}`
        );
        return;
    }

    try {
        void emotionQueue.add('analyze-entry', {
            entryId: entryId.toString(),
            content
        }).then(() => {
            console.log(
                `📨 Emotion analysis job queued for entry: ${entryId}`
            );
        }).catch((err) => {
            console.error(
                `⚠️ Emotion analysis queue unavailable for ${entryId}:`,
                err.message
            );
        });
    } catch (err) {
        console.error(
            `⚠️ Emotion analysis queue unavailable for ${entryId}:`,
            err.message
        );
    }
};

// CREATE ENTRY
const createEntry = async (userId, entryData) => {
    const { content, mood, date } = entryData;

    const entry = await entryRepository.create({
        user: userId,
        content,
        mood,
        date,
        emotionTags: []
    });

    // Invalidate old cached entries
    invalidateEntriesCache(userId);

    // Emotion analysis is supplementary and must not delay saving an entry.
    queueEmotionAnalysis(entry._id, entry.content);

    return entry;
};


// GET ALL ENTRIES
const getEntries = async (userId, page = 1, limit = 20) => {
    page = Number(page);
    limit = Number(limit);

    const skip = (page - 1) * limit;

    if (isRedisEnabled()) {
        const cachedData = await getCachedEntries(
            userId,
            page,
            limit
        );

        if (cachedData) {
            console.log(
                `⚡ Cache HIT: user=${userId}, page=${page}`
            );

            return cachedData;
        }

        console.log(
            `🐢 Cache MISS: user=${userId}, page=${page}`
        );
    }

    const [entries, totalEntries] = await Promise.all([
        entryRepository.findByUserPaginated(
            userId,
            skip,
            limit
        ),
        entryRepository.countByUser(userId)
    ]);

    const formattedEntries = entries.map(entry => ({
        id: entry._id,
        content: entry.content,
        mood: entry.mood,
        emotionTags: entry.emotionTags,
        date: entry.date,
        lastEdited: entry.lastEdited
    }));

    const totalPages = Math.ceil(totalEntries / limit);

    const result = {
        entries: formattedEntries,
        pagination: {
            page,
            limit,
            totalEntries,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };

    cacheEntries(
        userId,
        page,
        limit,
        result
    );

    return result;
};


// UPDATE ENTRY
const updateEntry = async (entryId, userId, entryData) => {
    const entry = await entryRepository.findById(entryId);

    if (!entry) {
        const error = new Error('Entry not found');
        error.statusCode = 404;
        throw error;
    }

    if (entry.user.toString() !== userId) {
        const error = new Error('Not authorized');
        error.statusCode = 403;
        throw error;
    }

    console.log(
        `🔄 Updating entry ${entryId} for user ${userId}`
    );

    const { content, mood } = entryData;

    let shouldAnalyzeEmotion = false;

    // Content changed → re-analyze emotions
    if (content !== undefined && content !== entry.content) {
        entry.content = content;

        // Existing tags are no longer valid
        entry.emotionTags = [];
        shouldAnalyzeEmotion = true;
    }

    // Allow mood to be cleared
    if (mood !== undefined) {
        entry.mood = mood;
    }

    entry.lastEdited = Date.now();

    const updatedEntry = await entryRepository.save(entry);

    // Entry changed → invalidate cached entries
    invalidateEntriesCache(userId);

    if (shouldAnalyzeEmotion) {
        queueEmotionAnalysis(updatedEntry._id, updatedEntry.content);
    }

    console.log(
        `✅ Entry updated successfully: ${updatedEntry._id}`
    );

    return updatedEntry;
};


// DELETE ENTRY
const deleteEntry = async (entryId, userId) => {
    const entry = await entryRepository.findById(entryId);

    if (!entry) {
        const error = new Error('Entry not found');
        error.statusCode = 404;
        throw error;
    }

    if (entry.user.toString() !== userId) {
        const error = new Error('Not authorized');
        error.statusCode = 403;
        throw error;
    }

    await entryRepository.deleteById(entryId);

    // Entry deleted → invalidate cache
    invalidateEntriesCache(userId);

    console.log(
        `🗑️ Entry deleted successfully: ${entryId}`
    );

    return {
        message: 'Entry deleted successfully'
    };
};


module.exports = {
    createEntry,
    getEntries,
    updateEntry,
    deleteEntry
};
