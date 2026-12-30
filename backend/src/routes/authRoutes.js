const express = require('express');
const {
  login,
  changePassword,
  getMe,
  logout,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  loginSchema,
  changePasswordSchema,
} = require('../utils/validationSchemas');

const router = express.Router();

router.post('/login', validate(loginSchema), login);
router.post(
  '/change-password',
  protect,
  validate(changePasswordSchema),
  changePassword
);
router.get('/me', protect, getMe);
router.post('/logout', logout);

module.exports = router;
