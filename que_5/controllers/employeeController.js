const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET;

exports.login = async (req, res) => {
	try {
		const { empid, password } = req.body;
		const emp = await Employee.findOne({ empId: empid });
		if (!emp) return res.status(400).json({ msg: 'Invalid credentials' });
		const isMatch = await bcrypt.compare(password, emp.password);
		if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
		const token = jwt.sign({ id: emp._id }, JWT_SECRET, { expiresIn: '1h' });
		res.cookie('token', token, { httpOnly: true });
		res.json({ msg: 'Login successful' });
	} catch (err) {
		console.error('Employee login error:', err);
		res.status(500).json({ msg: 'Server error', error: err.message });
	}
};

exports.logout = (req, res) => {
	res.clearCookie('token');
	res.redirect('/login.html');
};

exports.profile = async (req, res) => {
	const emp = await Employee.findById(req.user.id).select('-password');
	res.json(emp);
};

exports.renderProfile = (req, res) => {
	res.sendFile(path.join(__dirname, '../public/html/profile.html'));
};
