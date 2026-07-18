const express = require('express');
const router = express.Router();
const { protect, checkSubscription } = require('../middleware/auth');
const {
  generateInsights,
  predictRevenue,
  predictChurn,
  chatAssistant,
  generateEmail,
  generateReport
} = require('../controllers/ai.controller');

router.use(protect);
router.use(checkSubscription('pro'));

router.post('/insights', generateInsights);
router.post('/predict-revenue', predictRevenue);
router.post('/predict-churn', predictChurn);
router.post('/chat', chatAssistant);
router.post('/generate-email', generateEmail);
router.post('/generate-report', generateReport);

module.exports = router;