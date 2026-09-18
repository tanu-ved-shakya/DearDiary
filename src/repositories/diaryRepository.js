const Diary = require('../../models/Diary');

const findByUser = async (userId) => {
    return await Diary.find({ user: userId }).sort({ createdAt: -1 });
};

const create = async (diaryData) => {
    return await Diary.create(diaryData);
};

const findById = async (diaryId) => {
    return await Diary.findById(diaryId);
};

const deleteById = async (diaryId) => {
    return await Diary.findByIdAndDelete(diaryId);
};

module.exports = {
    findByUser,
    create,
    findById,
    deleteById
};