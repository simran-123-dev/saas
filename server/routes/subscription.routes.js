const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getPlans,
  getCurrentSubscription,
  cancelSubscription,
  resumeSubscription,
  getSubscriptionInvoices
} = require('../controllers/subscription.controller');

// Get all plans
router.get('/plans', getPlans);

// All remaining routes are protected
router.use(protect);

// Get current user subscription
router.get('/current', getCurrentSubscription);

// Cancel subscription
router.put('/:subscriptionId/cancel', cancelSubscription);

// Resume subscription
router.put('/:subscriptionId/resume', resumeSubscription);

// Get subscription invoices
router.get('/:subscriptionId/invoices', getSubscriptionInvoices);

module.exports = router;
