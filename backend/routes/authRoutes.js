const express = require('express');
const router = express.Router();
const { requireAuth } = require('../config/auth');
const { register, login, me } = require('../controllers/authController');

// Email + password authentication
router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, me);

module.exports = router;
