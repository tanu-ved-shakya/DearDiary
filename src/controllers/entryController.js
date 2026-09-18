const entryService = require('../services/entryService');

const createEntry = async (req, res, next) => {
    try {
        const entry = await entryService.createEntry(
            req.user.id,
            req.body
        );

        res.json({
            id: entry._id,
            content: entry.content,
            date: entry.date,
            dateFormatted: new Date(entry.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            mood: entry.mood,
            emotionTags: entry.emotionTags,
            lastEdited: entry.lastEdited
        });
    } catch (err) {
        next(err);
    }
};

const getEntries = async (req, res, next) => {
    try {

        // console.log(' QUERY:', req.query);

        const page = req.query.page || 1;
        const limit = req.query.limit || 20;

        // console.log(' PAGE:', page);
        // console.log(' LIMIT:', limit);    

        const result = await entryService.getEntries(
            req.user.id,
            page,
            limit
        );

        res.json(result);

        
    } catch (err) {
        next(err);
    }
};

const updateEntry = async (req, res, next) => {
    try {
        const entry = await entryService.updateEntry(
            req.params.id,
            req.user.id,
            req.body
        );

        res.json(entry);
    } catch (err) {
        next(err);
    }
};

const deleteEntry = async (req, res, next) => {
    try {
        await entryService.deleteEntry(
            req.params.id,
            req.user.id
        );

        res.json({ msg: 'Entry removed' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createEntry,
    getEntries,
    updateEntry,
    deleteEntry
};