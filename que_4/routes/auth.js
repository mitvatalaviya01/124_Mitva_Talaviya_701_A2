const router = require("express").Router();
const authController = require('../controllers/authController');

router.get('/', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);

module.exports = router;
