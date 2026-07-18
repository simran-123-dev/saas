const express = require('express');
const router = express.Router();
const { validate, authValidation } = require('../middleware/validation');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  register,
  login,
  verifyEmail,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword
} = require('../controllers/auth.controller');

// Public routes
router.post('/register', authLimiter, authValidation.register, validate, register);
router.post('/login', authLimiter, authValidation.login, validate, login);
router.get('/verify/:token', verifyEmail);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, authValidation.resetPassword, validate, resetPassword);

// Protected routes
router.post('/logout', protect, logout);

module.exports = router;