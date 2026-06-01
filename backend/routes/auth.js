// routes/auth.js
const router   = require('express').Router();
const { login, getMe } = require('../controllers/authController');
const { authenticate }  = require('../middleware/auth');
const { loginValidator } = require('../validators/authValidators');
const validate           = require('../utils/validationResult');

router.post('/login', loginValidator, validate, login);
router.get('/me',     authenticate,  getMe);

module.exports = router;
