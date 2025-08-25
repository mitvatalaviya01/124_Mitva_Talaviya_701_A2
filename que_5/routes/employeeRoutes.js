const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');


// JWT authentication middleware
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;
function authenticateToken(req, res, next) {
	const token = req.cookies.token || req.headers['authorization'];
	if (!token) return res.status(401).json({ msg: 'Not authenticated' });
	jwt.verify(token, JWT_SECRET, (err, user) => {
		if (err) return res.status(401).json({ msg: 'Not authenticated' });
		req.user = user;
		next();
	});
}

// Employee login
router.post('/login', employeeController.login);
// Employee logout
router.get('/logout', employeeController.logout);
// Employee profile (API, protected)
router.get('/profile', authenticateToken, employeeController.profile);
// Employee profile (HTML)
router.get('/profile.html', employeeController.renderProfile);

module.exports = router;
