const mongoose = require('mongoose');
const passport = require('passport');
const User = require('../models/user');

// Register a new user
const register = async (req, res) => {

    // Validate that all required fields are present
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ "message": "All fields required" });
    }

    const user = new User({
        name: req.body.name,
        email: req.body.email
    });

    // Generate the password hash and salt
    user.setPassword(req.body.password);

    try {
        await user.save();

        // Generate a JWT for the new user
        const token = user.generateJWT();

        return res
            .status(200)
            .json({ token });
    } catch (err) {
        return res
            .status(400)
            .json(err);
    }
};

// Login an existing user
const login = (req, res, next) => {

    // Validate that email and password are present
    if (!req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ "message": "All fields required" });
    }

    // Delegate authentication to Passport
    passport.authenticate('local', (err, user, info) => {

        if (err) {
            // Error in authentication process
            return res
                .status(404)
                .json(err);
        }

        if (user) {
            // Authentication succeeded
            const token = user.generateJWT();

            res
                .status(200)
                .json({ token });
        } else {
            // Authentication failed
            res
                .status(401)
                .json(info);
        }

    })(req, res, next);
};

// Export methods that drive endpoints
module.exports = {
    register,
    login
};