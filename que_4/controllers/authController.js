const Admin = require('../models/Admin');
const { body, validationResult } = require('express-validator');

// Render login page
exports.getLogin = (req, res) => {
    res.render('login', { message: req.flash('error'), errors: {}, data: {} });
};

// Handle login
exports.postLogin = [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),

    async (req, res) => {
        const errors = validationResult(req);
        const data = req.body;

        if (!errors.isEmpty()) {
            return res.render('login', { errors: errors.mapped(), data, message: null });
        }

        try {
            const { username, password } = req.body;
            const admin = await Admin.findOne({ username });

            if (!admin || password !== admin.password) {
                req.flash('error', 'Invalid username or password');
                return res.redirect('/');
            }

            req.session.admin = { id: admin._id, username: admin.username };
            res.redirect('/dashboard');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Something went wrong');
            res.redirect('/');
        }
    }
];

// Logout
exports.logout = (req, res) => {
    req.session.destroy(() => res.redirect('/'));
};
