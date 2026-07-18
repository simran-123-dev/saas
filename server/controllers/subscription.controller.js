const Subscription = require('../models/Subscription.model');
const User = require('../models/User.model');
const Invoice = require('../models/Invoice.model');
const NotificationService = require('../services/notification.service');

// Get all plans
const getPlans = async (req, res) => {
  try {
    const plans = [
      {
        id: 'free',
        name: 'Free',
        amount: 0,
        currency: 'INR',
        features: ['Basic Features', '1 Team Member', 'Limited Support']
      },
      {
        id: 'basic',
        name: 'Basic',
        amount: 999,
        currency: 'INR',
        features: ['All Free Features', '5 Team Members', 'Priority Support', 'Basic Analytics']
      },
      {
        id: 'pro',
        name: 'Pro',
        amount: 2999,
        currency: 'INR',
        features: ['All Basic Features', '20 Team Members', '24/7 Support', 'Advanced Analytics', 'API Access']
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        amount: 9999,
        currency: 'INR',
        features: ['All Pro Features', 'Unlimited Team Members', 'Dedicated Support', 'Custom Solutions', 'SLA']
      }
    ];

    res.json({
      success: true,
      data: { plans }
    });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get plans'
    });
  }
};

// Get current user subscription
const getCurrentSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ 
      user: req.user._id,
      status: { $in: ['active', 'pending'] }
    }).sort({ createdAt: -1 });

    if (!subscription) {
      return res.json({
        success: true,
        data: { subscription: null, plan: 'free' }
      });
    }

    res.json({
      success: true,
      data: { subscription }
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subscription'
    });
  }
};

// NEW: Direct subscription activation (no payment)
const activateSubscription = async (req, res) => {
  try {
    const { planId, billingCycle = 'monthly' } = req.body;
    
    const validPlans = ['free', 'basic', 'pro', 'enterprise'];
    if (!validPlans.includes(planId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan'
      });
    }

    const user = await User.findById(req.user._id);

    // Calculate expiry date
    const expiryDate = new Date();
    if (billingCycle === 'monthly') {
      expiryDate.setMonth(expiryDate.getMonth() + 1);
    } else {
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    }

    // Create subscription
    const subscription = new Subscription({
      user: user._id,
      plan: planId,
      price: planId === 'free' ? 0 : [999, 2999, 9999][['basic', 'pro', 'enterprise'].indexOf(planId)] || 0,
      currency: 'INR',
      billingCycle,
      status: 'active',
      startDate: new Date(),
      expiryDate,
      paymentMethod: 'mock',
      autoRenew: true
    });

    await subscription.save();

    // Update user
    user.subscription.plan = planId;
    user.subscription.status = 'active';
    user.subscription.startDate = new Date();
    user.subscription.expiryDate = expiryDate;
    await user.save();

    // Create mock invoice
    const invoice = new Invoice({
      user: user._id,
      subscription: subscription._id,
      amount: planId === 'free' ? 0 : [999, 2999, 9999][['basic', 'pro', 'enterprise'].indexOf(planId)] || 0,
      currency: 'INR',
      plan: planId,
      billingCycle,
      status: 'paid',
      paymentMethod: 'mock',
      paidAt: new Date(),
      items: [{
        description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan - ${billingCycle}`,
        amount: planId === 'free' ? 0 : [999, 2999, 9999][['basic', 'pro', 'enterprise'].indexOf(planId)] || 0,
        quantity: 1
      }]
    });
    await invoice.save();

    // Send notification
    await NotificationService.create(user._id, {
      title: 'Subscription Activated! 🎉',
      message: `Your ${planId} plan has been activated successfully. Welcome to the premium experience!`,
      type: 'success',
      category: 'subscription',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'Subscription activated successfully',
      data: { subscription, isMock: true }
    });
  } catch (error) {
    console.error('Activate subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to activate subscription'
    });
  }
};

// Cancel subscription
const cancelSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const { reason } = req.body;

    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    if (subscription.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Subscription is not active'
      });
    }

    subscription.status = 'cancelled';
    subscription.cancelledAt = new Date();
    subscription.cancelReason = reason || 'Not specified';
    await subscription.save();

    // Update user
    await User.findByIdAndUpdate(req.user._id, {
      'subscription.status': 'cancelled'
    });

    await NotificationService.create(req.user._id, {
      title: 'Subscription Cancelled',
      message: `Your ${subscription.plan} subscription has been cancelled.`,
      type: 'warning',
      category: 'subscription',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel subscription'
    });
  }
};

// Resume subscription
const resumeSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.params;

    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    if (subscription.status !== 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Subscription is not cancelled'
      });
    }

    subscription.status = 'active';
    subscription.cancelledAt = null;
    subscription.cancelReason = null;
    await subscription.save();

    // Update user
    await User.findByIdAndUpdate(req.user._id, {
      'subscription.status': 'active'
    });

    await NotificationService.create(req.user._id, {
      title: 'Subscription Resumed',
      message: `Your ${subscription.plan} subscription has been resumed`,
      type: 'success',
      category: 'subscription',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'Subscription resumed successfully'
    });
  } catch (error) {
    console.error('Resume subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resume subscription'
    });
  }
};

// Get subscription invoices
const getSubscriptionInvoices = async (req, res) => {
  try {
    const { subscriptionId } = req.params;

    const invoices = await Invoice.find({
      subscription: subscriptionId,
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { invoices }
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get invoices'
    });
  }
};

module.exports = {
  getPlans,
  getCurrentSubscription,
  activateSubscription, // NEW: Direct activation
  cancelSubscription,
  resumeSubscription,
  getSubscriptionInvoices
};