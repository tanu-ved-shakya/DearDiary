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
        .required()
        .messages({
            'any.required': 'Start date is required',
            'date.format': 'Start date must be a valid ISO date'
        }),

    endDate: Joi.date()
        .iso()
        .required()
        .messages({
            'any.required': 'End date is required',
            'date.format': 'End date must be a valid ISO date'
        }),

    color: Joi.string()
        .trim()
        .max(30)
        .optional()
        .allow('', null)
});


module.exports = {
    createDiarySchema
};