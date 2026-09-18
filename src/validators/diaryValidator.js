const Joi = require('joi');

const createDiarySchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(1)
        .max(100)
        .required()
        .messages({
            'string.empty': 'Diary name is required',
            'string.min': 'Diary name cannot be empty',
            'string.max':
                'Diary name cannot exceed 100 characters',
            'any.required': 'Diary name is required'
        }),

    startDate: Joi.date()
        .iso()
        .optional()
        .allow(null),

    endDate: Joi.date()
        .iso()
        .optional()
        .allow(null),

    color: Joi.string()
        .trim()
        .max(30)
        .optional()
        .allow('', null)
});


module.exports = {
    createDiarySchema
};