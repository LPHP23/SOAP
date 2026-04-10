const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const authValidation = require('../validations/authValidation');

router.post('/register', authValidation.register, authController.register);
router.post('/login', authValidation.login, authController.login);
router.post('/logout', authController.logout);
router.get('/profile', auth, authController.profile);

module.exports = router;
