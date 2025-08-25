const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET;

exports.login = async (req, res) => {
	const { username, password } = req.body;
	const admin = await Admin.findOne({ username });
	if (!admin) return res.status(400).json({ msg: 'Invalid credentials' });
	let isMatch = false;
	if (admin.password && admin.password.startsWith('$2')) {
		isMatch = await bcrypt.compare(password, admin.password);
	} else {
		const hash = await bcrypt.hash(admin.password, 10);
		await Admin.updateOne({ _id: admin._id }, { $set: { password: hash } });
		isMatch = await bcrypt.compare(password, hash);
	}
	if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
	const token = jwt.sign({ id: admin._id, role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });
	res.cookie('token', token, { httpOnly: true });
	res.json({ msg: 'Admin login successful' });
};

exports.renderPanel = (req, res) => {
	res.render('admin_panel');
};

exports.addEmployee = async (req, res) => {
	try {
		const empId = 'EMP' + uuidv4().slice(0, 8).toUpperCase();
		const rawPassword = Math.random().toString(36).slice(-8);
		const hashedPassword = await bcrypt.hash(rawPassword, 10);
		const { name, email, department, basicSalary, hra, da } = req.body;
		const totalSalary = Number(basicSalary) + Number(hra) + Number(da);
		const employee = new Employee({
			empId,
			name,
			email,
			department,
			basicSalary,
			hra,
			da,
			totalSalary,
			password: hashedPassword
		});
		await employee.save();
		let transporter = nodemailer.createTransport({
			service: 'gmail',
			auth: {
				user: 'sanjanasosaliya@gmail.com',
				pass: 'vthy sioo ppqn xafj'
			}
		});
		await transporter.sendMail({
			from: 'sanjanasosaliya@gmail.com',
			to: email,
			subject: 'Welcome to ERP',
			text: `Your Employee ID: ${empId}\nPassword: ${rawPassword}`
		});
		res.json({ msg: 'Employee added and email sent', empId });
	} catch (err) {
		res.status(500).json({ msg: 'Error adding employee', error: err.message });
	}
};

exports.listEmployees = async (req, res) => {
	const employees = await Employee.find().select('-password');
	res.json(employees);
};

exports.updateEmployee = async (req, res) => {
	const { name, email, department, basicSalary, hra, da } = req.body;
	const totalSalary = Number(basicSalary) + Number(hra) + Number(da);
	await Employee.findByIdAndUpdate(req.params.id, { name, email, department, basicSalary, hra, da, totalSalary });
	res.json({ msg: 'Employee updated' });
};

exports.deleteEmployee = async (req, res) => {
	await Employee.findByIdAndDelete(req.params.id);
	res.json({ msg: 'Employee deleted' });
};

exports.grantLeave = async (req, res) => {
	const leave = await Leave.findByIdAndUpdate(req.params.id, { grant: 'yes' }, { new: true }).populate('emp', 'empId name');
	res.json({ msg: 'Leave granted', leave });
};

exports.listLeaves = async (req, res) => {
	const leaves = await Leave.find().populate('emp', 'empId name');
	res.json(leaves);
};
