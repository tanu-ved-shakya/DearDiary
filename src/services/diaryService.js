const diaryRepository = require('../repositories/diaryRepository');

const getDiaries = async (userId) => {
    return await diaryRepository.findByUser(userId);
};

const createDiary = async (userId, diaryData) => {
    const { name, startDate, endDate, color } = diaryData;

    return await diaryRepository.create({
        user: userId,
        name,
        startDate,
        endDate,
        color
    });
};

const deleteDiary = async (diaryId, userId) => {
    const diary = await diaryRepository.findById(diaryId);

    if (!diary) {
        const error = new Error('Diary not found');
        error.statusCode = 404;
        throw error;
    }

    // Ensure the authenticated user owns the diary
    if (diary.user.toString() !== userId) {
        const error = new Error('User not authorized');
        error.statusCode = 403;
        throw error;
    }

    await diaryRepository.deleteById(diaryId);
};

module.exports = {
    getDiaries,
    createDiary,
    deleteDiary
};