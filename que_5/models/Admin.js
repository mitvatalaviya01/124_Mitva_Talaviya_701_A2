const mongoose = require("../config/db");

const adminSchema = mongoose.Schema({
    username: String,
    password: String 
});

const Admin = mongoose.model('Admin', adminSchema, "admins"); //MODEL

module.exports = Admin;
