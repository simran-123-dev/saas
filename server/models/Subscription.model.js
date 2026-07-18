const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plan: {
    type: String,
    enum: ['free', 'basic', 'pro', 'enterprise'],
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'yearly'],
    default: 'monthly'
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'expired', 'pending'],
    default: 'pending'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: true
  },
  // Payment fields (optional - can keep for future)
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySubscriptionId: String,
  stripeSubscriptionId: String,
  stripeCustomerId: String,
  stripePriceId: String,
  autoRenew: {
    type: Boolean,
    default: true
  },
  cancelledAt: Date,
  cancelReason: String,
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'manual', 'mock'],
    default: 'mock'
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subscription', subscriptionSchema);