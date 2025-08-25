const Leave = require('../models/Leave');

exports.applyLeave = async (req, res) => {
	const { date, reason } = req.body;
	const leave = new Leave({ emp: req.user.id, date, reason, grant: 'no' });
	await leave.save();
	res.json({ msg: 'Leave applied' });
};

exports.listLeaves = async (req, res) => {
	const leaves = await Leave.find({ emp: req.user.id });
	res.json(leaves);
};
