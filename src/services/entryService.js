
const entryRepository = require('../repositories/entryRepository');
const emotionQueue = require('../queues/emotionQueue');

const {
    getCachedEntries,
    cacheEntries,
    invalidateEntriesCache
} = require('../config/cache');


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
    await invalidateEntriesCache(userId);

    // Queue emotion analysis in background
    await emotionQueue.add('analyze-entry', {
        entryId: entry._id.toString(),
        content: entry.content
    });

    console.log(
        `📨 Emotion analysis job queued for entry: ${entry._id}`
    );

    return entry;
};


// GET ALL ENTRIES
const getEntries = async (userId, page = 1, limit = 20) => {
    page = Number(page);
    limit = Number(limit);

    const skip = (page - 1) * limit;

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

    await cacheEntries(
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

    let emotionJobQueued = false;

    // Content changed → re-analyze emotions
    if (content !== undefined && content !== entry.content) {
        entry.content = content;

        // Existing tags are no longer valid
        entry.emotionTags = [];

        await emotionQueue.add('analyze-entry', {
            entryId: entry._id.toString(),
            content: content
        });

        emotionJobQueued = true;
    }

    // Allow mood to be cleared
    if (mood !== undefined) {
        entry.mood = mood;
    }

    entry.lastEdited = Date.now();

    const updatedEntry = await entryRepository.save(entry);

    // Entry changed → invalidate cached entries
    await invalidateEntriesCache(userId);

    if (emotionJobQueued) {
        console.log(
            `📨 Emotion analysis job queued for updated entry: ${entryId}`
        );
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
    await invalidateEntriesCache(userId);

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