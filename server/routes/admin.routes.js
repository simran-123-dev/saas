const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardAnalytics,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  suspendUser,
  getSubscriptionAnalytics
} = require('../controllers/admin.controller');

router.use(protect);
router.use(authorize('tenant_admin', 'admin', 'super_admin'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/users', getAllUsers);
router.get('/users/:userId', getUserById);
router.put('/users/:userId', updateUser);
router.delete('/users/:userId', deleteUser);
router.post('/users/:userId/suspend', suspendUser);
router.get('/subscriptions/analytics', getSubscriptionAnalytics);

module.exports = router;
