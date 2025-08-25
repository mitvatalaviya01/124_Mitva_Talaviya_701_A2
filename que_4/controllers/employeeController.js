const Employee = require('../models/Employee');
const transporter = require('../config/mailer');
const { body, validationResult } = require('express-validator');

// Utility functions
function generateEmpId() {
    return 'EMP' + Math.floor(Math.random() * 10000);
}

function calculateSalary(basic, hra, da) {
    return basic + hra + da;
}

// List Employees
exports.listEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();
        res.render('employee-list', { employees });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching employees");
    }
};

// Render Add Employee Form
exports.getAddEmployee = (req, res) => {
    res.render('employee-form', { errors: {}, data: {} });
};

// Handle Add Employee with validation
exports.postAddEmployee = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('basicSalary').isNumeric().withMessage('Basic Salary must be a number'),
    body('hra').isNumeric().withMessage('HRA must be a number'),
    body('da').isNumeric().withMessage('DA must be a number'),

    async (req, res) => {
        const errors = validationResult(req);
        const data = req.body;

        if (!errors.isEmpty()) {
            return res.render('employee-form', { errors: errors.mapped(), data });
        }

        try {
            const empId = generateEmpId();
            const { name, email, department, basicSalary, hra, da } = req.body;
            const totalSalary = calculateSalary(Number(basicSalary), Number(hra), Number(da));
            const password = Math.random().toString(36).slice(-8);

            const emp = new Employee({
                empId,
                name,
                email,
                department,
                basicSalary,
                hra,
                da,
                totalSalary,
                password
            });

            await emp.save();

            // Send email to employee
            await transporter.sendMail({
                from: 'mitvatalaviya@gmail.com',
                to: email,
                subject: 'Welcome to Company',
                text: `Hello ${name},\nYour Employee ID: ${empId}\nPassword: ${password}`
            });

            res.redirect('/employees');
        } catch (err) {
            console.error("Error adding employee:", err);
            res.status(500).send('Error adding employee: ' + err.message);
        }
    }
];

// Render Edit Employee Form
exports.getEditEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.redirect('/employees');

        res.render('employee-edit', { errors: {}, data: employee });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching employee");
    }
};

// Handle Edit Employee with validation
exports.postEditEmployee = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('basicSalary').isNumeric().withMessage('Basic Salary must be a number'),
    body('hra').isNumeric().withMessage('HRA must be a number'),
    body('da').isNumeric().withMessage('DA must be a number'),

    async (req, res) => {
        const errors = validationResult(req);
        const data = req.body;
        data._id = req.params.id; // keep id for form action

        if (!errors.isEmpty()) {
            return res.render('employee-edit', { errors: errors.mapped(), data });
        }

        try {
            const { name, email, department, basicSalary, hra, da } = req.body;
            const totalSalary = calculateSalary(Number(basicSalary), Number(hra), Number(da));

            await Employee.findByIdAndUpdate(req.params.id, {
                name, email, department, basicSalary, hra, da, totalSalary
            });

            res.redirect('/employees');
        } catch (err) {
            console.error(err);
            res.status(500).send("Error updating employee");
        }
    }
];

// Delete Employee
exports.deleteEmployee = async (req, res) => {
    try {
        await Employee.findByIdAndDelete(req.params.id);
        res.redirect('/employees');
    } catch (err) {
        console.error(err);
        res.status(500).send("Error deleting employee");
    }
};
