const express = require('express');
const router = express.Router();

const auth = require('../src/middleware/auth');
const diaryController = require('../src/controllers/diaryController');

const validate = require('../src/middleware/validate');
const {
    createDiarySchema
} = require('../src/validators/diaryValidator');

// @route   GET /api/diaries
// @desc    Get all diaries for a user
// @access  Private
router.get('/', auth, diaryController.getDiaries);

// @route   POST /api/diaries
// @desc    Create a new diary collection
// @access  Private
router.post('/', auth, validate(createDiarySchema), diaryController.createDiary);

// @route   DELETE /api/diaries/:id
// @desc    Delete a diary collection
// @access  Private
router.delete('/:id', auth, diaryController.deleteDiary);

module.exports = router;