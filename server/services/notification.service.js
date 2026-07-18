const Notification = require('../models/Notification.model');
const { sendEmail } = require('../config/email');

class NotificationService {
  static async create(userId, data) {
    try {
      const notification = new Notification({
        user: userId,
        ...data
      });
      await notification.save();

      // Also send email if important
      if (['high', 'medium'].includes(data.priority)) {
        await this.sendEmailNotification(userId, data);
      }

      return notification;
    } catch (error) {
      console.error('Notification creation error:', error);
      throw error;
    }
  }

  static async sendEmailNotification(userId, data) {
    try {
      // Get user email from DB
      const User = require('../models/User.model');
      const user = await User.findById(userId);
      
      if (user && user.preferences?.notifications?.email !== false) {
        await sendEmail({
          to: user.email,
          subject: data.title,
          text: data.message,
          html: `<p>${data.message}</p>`
        });
      }
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }

  static async markAsRead(notificationId, userId) {
    return await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { read: true, readAt: new Date() },
      { new: true }
    );
  }

  static async getUnreadCount(userId) {
    return await Notification.countDocuments({ user: userId, read: false });
  }

  static async deleteOldNotifications(days = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return await Notification.deleteMany({
      read: true,
      createdAt: { $lt: cutoffDate }
    });
  }
}

module.exports = NotificationService;