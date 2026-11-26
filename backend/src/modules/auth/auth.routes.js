const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middlewares/auth.middleware');
const { validateRequest } = require('../../middlewares/validate.middleware');
const {
  loginValidator,
  registerValidator,
  registerMosqueValidator,
  changePasswordValidator,
  updateProfileValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  requestMosqueAccessValidator,
} = require('./auth.validator');
const {
  login,
  getMe,
  register,
  registerMosque,
  changePassword,
  updateProfile,
  forgotPassword,
  resetPassword,
  requestMosqueAccess,
} = require('./auth.controller');

router.post('/login',                  loginValidator,                validateRequest, login);
router.get('/me',                      authenticate,                                   getMe);
router.post('/register',               registerValidator,             validateRequest, register);
router.post('/register-mosque',        registerMosqueValidator,       validateRequest, registerMosque);
router.post('/request-mosque-access',  requestMosqueAccessValidator,  validateRequest, requestMosqueAccess);
router.post('/forgot-password',        forgotPasswordValidator,       validateRequest, forgotPassword);
router.post('/reset-password',   resetPasswordValidator,   validateRequest, resetPassword);
router.post('/change-password',  authenticate, changePasswordValidator, validateRequest, changePassword);
router.put('/profile',           authenticate, updateProfileValidator, validateRequest, updateProfile);

module.exports = router;

