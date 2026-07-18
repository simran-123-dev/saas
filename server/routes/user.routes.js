const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate, userValidation } = require('../middleware/validation');
const {
  upload,
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  deleteAccount,
  getUserStats
} = require('../controllers/user.controller');

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', userValidation.updateProfile, validate, updateProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.put('/password', userValidation.changePassword, validate, changePassword);
router.delete('/account', deleteAccount);
router.get('/stats', getUserStats);

module.exports = router;