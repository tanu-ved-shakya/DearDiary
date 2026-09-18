const diaryService = require('../services/diaryService');

const getDiaries = async (req, res, next) => {
    try {
        const diaries = await diaryService.getDiaries(req.user.id);

        res.json(diaries);
    } catch (err) {
        next(err);
    }
};

const createDiary = async (req, res, next) => {
    try {
        const diary = await diaryService.createDiary(
            req.user.id,
            req.body
        );

        res.json(diary);
    } catch (err) {
        next(err);
    }
};

const deleteDiary = async (req, res, next) => {
    try {
        await diaryService.deleteDiary(
            req.params.id,
            req.user.id
        );

        res.json({ msg: 'Diary removed' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getDiaries,
    createDiary,
    deleteDiary
};