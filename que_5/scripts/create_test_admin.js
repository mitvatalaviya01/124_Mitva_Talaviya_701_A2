// Script to create a test admin user with a known password
require("dotenv").config();
const mongoose = require("../config/db");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

async function createTestAdmin() {
  try {
    const username = "admin";
    const password = "admin123";
    const hashedPassword = await bcrypt.hash(password, 10);
    // Find admin with username 'admin' or 'admin,'
    let admin =
      (await Admin.findOne({ username })) ||
      (await Admin.findOne({ username: "admin," }));
    if (admin) {
      admin.username = username; // Fix username if needed
      admin.password = hashedPassword; // Always set hashed password
      await admin.save();
      console.log("Test admin username and password updated.");
    } else {
      admin = new Admin({ username, password: hashedPassword });
      await admin.save();
      console.log("Test admin created.");
    }
    process.exit(0);
  } catch (err) {
    console.error("Error creating test admin:", err);
    process.exit(1);
  }
}

createTestAdmin();
