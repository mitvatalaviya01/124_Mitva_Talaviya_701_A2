const router = require('express').Router();
const employeeController = require('../controllers/employeeController');

function isAuthenticated(req, res, next) {
    if (!req.session.admin) return res.redirect('/');
    next();
}

router.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard', { admin: req.session.admin });
});

router.get('/employees', isAuthenticated, employeeController.listEmployees);
router.get('/employees/add', isAuthenticated, employeeController.getAddEmployee);
router.post('/employees/add', isAuthenticated, employeeController.postAddEmployee);
router.get('/employees/edit/:id', isAuthenticated, employeeController.getEditEmployee);
router.post('/employees/edit/:id', isAuthenticated, employeeController.postEditEmployee);
router.get('/employees/delete/:id', isAuthenticated, employeeController.deleteEmployee);

module.exports = router;
