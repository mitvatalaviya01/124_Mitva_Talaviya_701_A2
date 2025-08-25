const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');

// Apply for leave
router.post('/apply', leaveController.applyLeave);
// List leaves for employee
router.get('/', leaveController.listLeaves);

module.exports = router;
