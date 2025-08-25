// Script to hash all plain text employee passwords in the database
require("dotenv").config();
const mongoose = require("../config/db");
const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");

async function hashPasswords() {
  try {
    const employees = await Employee.find();
    for (const emp of employees) {
      // If password is already hashed (starts with $2), skip
      if (emp.password && emp.password.startsWith("$2")) continue;
      // Hash plain text password
      const hashed = await bcrypt.hash(emp.password, 10);
      emp.password = hashed;
      await emp.save();
      console.log(`Hashed password for employee ${emp.empId}`);
    }
    console.log("All plain text passwords have been hashed.");
    process.exit(0);
  } catch (err) {
    console.error("Error hashing passwords:", err);
    process.exit(1);
  }
}

hashPasswords();
