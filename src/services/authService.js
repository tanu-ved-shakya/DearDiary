const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userRepository = require('../repositories/userRepository');

const { JWT_SECRET } = require('../config/env');

const registerUser = async (userData) => {
    const { name, email, password } = userData;

    const existingUser =
        await userRepository.findByEmail(email);

    if (existingUser) {
        console.log(`⚠️ User already exists: ${email}`);

        const error = new Error('User already exists');
        error.statusCode = 400;
        throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword =
        await bcrypt.hash(password, salt);

    const user = await userRepository.create({
        name,
        email,
        password: hashedPassword
    });

    const payload = {
        user: {
            id: user.id
        }
    };

    const token = jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: '7d' }
    );

    console.log(
        `✅ User registered successfully: ${user.email} (ID: ${user.id})`
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    };
};


const loginUser = async (email, password) => {
    const user = await userRepository.findByEmail(email);

    if (!user) {
        console.log(`❌ Login failed: User not found (${email})`);

        const error = new Error('Invalid Credentials');
        error.statusCode = 400;
        throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        const error = new Error('Invalid Credentials');
        error.statusCode = 400;
        throw error;
    }

    const payload = {
        user: {
            id: user.id
        }
    };

    const token = jwt.sign(
        payload,
        JWT_SECRET,
        { expiresIn: '7d' }
    );

    console.log(`✅ User logged in successfully: ${user.email}`);

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            profilePic: user.profilePic,
            quote: user.quote,
            writingTime: user.writingTime,
            goal: user.goal
        }
    };
};


module.exports = {
    registerUser,
    loginUser
};