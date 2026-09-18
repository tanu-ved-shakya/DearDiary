const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return res.status(400).json({
                msg: 'Validation failed',
                errors: error.details.map(detail => detail.message)
            });
        }

        // Replace body with validated/sanitized data
        req.body = value;

        next();
    };
};

module.exports = validate;