const User = require('../models/User.model');
const Subscription = require('../models/Subscription.model');
const Invoice = require('../models/Invoice.model');
const NotificationService = require('../services/notification.service');

// Get dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // User stats
    const totalUsers = await User.countDocuments();
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth }
    });
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const activeUsers = await User.countDocuments({ isActive: true });

    // Subscription stats
    const totalSubscriptions = await Subscription.countDocuments({ status: 'active' });
    const monthlyRevenue = await Invoice.aggregate([
      { $match: { 
        status: 'paid',
        paidAt: { $gte: startOfMonth }
      }},
      { $group: { _id: null, total: { $sum: '$amount' } }}
    ]);
    
    const yearlyRevenue = await Invoice.aggregate([
      { $match: { 
        status: 'paid',
        paidAt: { $gte: startOfYear }
      }},
      { $group: { _id: null, total: { $sum: '$amount' } }}
    ]);

    // Plan distribution
    const planDistribution = await Subscription.aggregate([
      { $match: { status: 'active' }},
      { $group: { 
        _id: '$plan', 
        count: { $sum: 1 } 
      }}
    ]);

    // Recent subscriptions
    const recentSubscriptions = await Subscription.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name email');

    // Revenue by plan
    const revenueByPlan = await Invoice.aggregate([
      { $match: { status: 'paid' }},
      { $group: {
        _id: '$plan',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }}
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          newThisMonth: newUsersThisMonth,
          verified: verifiedUsers,
          active: activeUsers
        },
        subscriptions: {
          total: totalSubscriptions,
          planDistribution
        },
        revenue: {
          monthly: monthlyRevenue[0]?.total || 0,
          yearly: yearlyRevenue[0]?.total || 0
        },
        recentSubscriptions,
        revenueByPlan
      }
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard analytics'
    });
  }
};

// Get all users (with pagination)
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const filter = req.query.filter || '';

    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (filter) {
      query['subscription.plan'] = filter;
    }

    const users = await User.find(query)
      .select('-password -refreshToken -resetPasswordToken')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('-password -refreshToken -resetPasswordToken');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's subscriptions
    const subscriptions = await Subscription.find({ user: userId })
      .sort({ createdAt: -1 });

    // Get user's invoices
    const invoices = await Invoice.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: { user, subscriptions, invoices }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user'
    });
  }
};

// Update user (admin)
const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, role, isActive, subscription } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (subscription) {
      user.subscription = { ...user.subscription, ...subscription };
    }

    await user.save();

    // Send notification to user
    await NotificationService.create(userId, {
      title: 'Account Updated',
      message: 'Your account has been updated by admin',
      type: 'info',
      category: 'user',
      priority: 'medium'
    });

    const updatedUser = await User.findById(userId)
      .select('-password -refreshToken -resetPasswordToken');

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
};

// Delete user (admin)
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete all user data
    await Subscription.deleteMany({ user: userId });
    await Invoice.deleteMany({ user: userId });
    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

// Suspend user
const suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = false;
    await user.save();

    // Cancel subscription
    await Subscription.findOneAndUpdate(
      { user: userId, status: 'active' },
      { status: 'cancelled' }
    );

    // Send notification
    await NotificationService.create(userId, {
      title: 'Account Suspended',
      message: 'Your account has been suspended. Please contact support.',
      type: 'error',
      category: 'user',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'User suspended successfully'
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to suspend user'
    });
  }
};

// Get subscription analytics
const getSubscriptionAnalytics = async (req, res) => {
  try {
    const timeframe = req.query.timeframe || 'month';
    let groupBy;

    switch (timeframe) {
      case 'day':
        groupBy = { $dayOfMonth: '$createdAt' };
        break;
      case 'week':
        groupBy = { $week: '$createdAt' };
        break;
      case 'year':
        groupBy = { $month: '$createdAt' };
        break;
      default: // month
        groupBy = { $month: '$createdAt' };
    }

    const subscriptionsByPeriod = await Subscription.aggregate([
      { $group: {
        _id: groupBy,
        count: { $sum: 1 },
        revenue: { $sum: '$price' }
      }},
      { $sort: { '_id': 1 } }
    ]);

    const churnRate = await Subscription.aggregate([
      { $group: {
        _id: null,
        total: { $sum: 1 },
        cancelled: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }},
      { $project: {
        rate: {
          $multiply: [
            { $divide: ['$cancelled', '$total'] },
            100
          ]
        }
      }}
    ]);

    res.json({
      success: true,
      data: {
        subscriptionsByPeriod,
        churnRate: churnRate[0]?.rate || 0
      }
    });
  } catch (error) {
    console.error('Get subscription analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subscription analytics'
    });
  }
};

module.exports = {
  getDashboardAnalytics,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  suspendUser,
  getSubscriptionAnalytics
};