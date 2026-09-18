const express = require('express');

const router = express.Router();

const entryController = require('../src/controllers/entryController');
const auth = require('../src/middleware/auth');
const validate = require('../src/middleware/validate');

const {
    createEntrySchema,
    updateEntrySchema
} = require('../src/validators/entryValidator');


// GET /api/entries
// Get entries for authenticated user
router.get(
    '/',
    auth,
    entryController.getEntries
);


// POST /api/entries
// Create a new entry
router.post(
    '/',
    auth,
    validate(createEntrySchema),
    entryController.createEntry
);


// PUT /api/entries/:id
// Update an entry
router.put(
    '/:id',
    auth,
    validate(updateEntrySchema),
    entryController.updateEntry
);


// DELETE /api/entries/:id
// Delete an entry
router.delete(
    '/:id',
    auth,
    entryController.deleteEntry
);


module.exports = router;