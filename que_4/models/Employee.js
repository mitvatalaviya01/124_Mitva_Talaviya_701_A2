const mongoose=require("../config/db");

const employeeSchema = mongoose.Schema({
    empId: { type: String, unique: true },
    name: String,
    email: String,
    department: String,
    basicSalary: Number,
    hra: Number,
    da: Number,
    totalSalary: Number,
    password: String
});

const Employee = mongoose.model('Employee', employeeSchema, "employees"); //MODEL

module.exports = Employee;