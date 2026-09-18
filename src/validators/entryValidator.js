const Joi = require('joi');

const createEntrySchema = Joi.object({
    content: Joi.string()
        .trim()
        .min(1)
        .max(50000)
        .required()
        .messages({
            'string.empty': 'Entry content is required',
            'string.min': 'Entry content cannot be empty',
            'string.max':
                'Entry content cannot exceed 50,000 characters',
            'any.required': 'Entry content is required'
        }),

    mood: Joi.string()
        .trim()
        .max(50)
        .allow('', null),

    date: Joi.date()
        .iso()
        .optional()
});


const updateEntrySchema = Joi.object({
    content: Joi.string()
        .trim()
        .min(1)
        .max(50000)
        .optional(),

    mood: Joi.string()
        .trim()
        .max(50)
        .allow('', null),

    date: Joi.date()
        .iso()
        .optional()
})
.min(1);


module.exports = {
    createEntrySchema,
    updateEntrySchema
};