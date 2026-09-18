const authService = require('../services/authService');

const register = async (req, res, next) => {
    try {
        console.log(
            `👤 New registration request for: ${req.body.email}`
        );

        const result = await authService.registerUser(req.body);

        res.json(result);
    } catch (err) {
        console.error('Registration Error:', err.message);
        next(err);
    }
};


const login = async (req, res, next) => {
    try {
        console.log(
            `🔑 Login request for: ${req.body.email}`
        );

        const { email, password } = req.body;

        const result = await authService.loginUser(
            email,
            password
        );

        res.json(result);
    } catch (err) {
        console.error('Login Error:', err.message);
        next(err);
    }
};


module.exports = {
    register,
    login
};