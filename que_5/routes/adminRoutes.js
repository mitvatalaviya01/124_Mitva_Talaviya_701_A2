const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin login
router.post('/login', adminController.login);

// Admin panel
router.get('/panel', adminController.renderPanel);

// Employee management
router.post('/employees', adminController.addEmployee);
router.get('/employees', adminController.listEmployees);
router.put('/employees/:id', adminController.updateEmployee);
router.delete('/employees/:id', adminController.deleteEmployee);

// Leave management
router.put('/leaves/:id/grant', adminController.grantLeave);
router.get('/leaves', adminController.listLeaves);

module.exports = router;
