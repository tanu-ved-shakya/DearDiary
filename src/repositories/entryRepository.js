const Entry = require('../../models/Entry');

const create = async (entryData) => {
    return await Entry.create(entryData);
};

const findByUser = async (userId) => {
    return await Entry.find({ user: userId }).sort({ date: -1 });
};

const findByUserPaginated = async (userId, skip, limit) => {
    return await Entry.find({ user: userId })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit);
};

const countByUser = async (userId) => {
    return await Entry.countDocuments({ user: userId });
};

const findById = async (entryId) => {
    return await Entry.findById(entryId);
};

const save = async (entry) => {
    return await entry.save();
};

const deleteById = async (entryId) => {
    return await Entry.deleteOne({ _id: entryId });
};

const updateEmotionTags = async (entryId, emotionTags) => {
    return await Entry.findByIdAndUpdate(
        entryId,
        { emotionTags },
        { new: true }
    );
};

module.exports = {
    create,
    findByUser,
    findByUserPaginated,
    countByUser,
    findById,
    save,
    deleteById,
    updateEmotionTags
};