const Notification = require('../models/notification.model');
const User = require('../models/user.model');
const { getIO } = require('../config/socket');

/**
 * Create a notification in DB and emit it in real-time via Socket.IO
 */
const createNotification = async ({
  recipient,
  title,
  message,
  type = 'GENERAL',
  link = '',
}) => {
  if (!recipient) return null;

  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
    link,
  });

  const io = getIO();
  if (io) {
    io.to(recipient.toString()).emit('new_notification', notification);
  }

  return notification;
};

/**
 * Notify all admin users
 */
const notifyAdmins = async ({ title, message, type = 'GENERAL', link = '' }) => {
  const admins = await User.find({ role: 'admin' }).select('_id');
  if (!admins.length) return [];

  return Promise.all(
    admins.map((admin) =>
      createNotification({
        recipient: admin._id,
        title,
        message,
        type,
        link,
      })
    )
  );
};

/**
 * Get notifications for a user
 */
const getUserNotifications = async (userId, limit = 30) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(limit),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return { notifications, unreadCount };
};

/**
 * Mark a single notification as read
 */
const markAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
};

/**
 * Mark all notifications as read for a user
 */
const markAllAsRead = async (userId) => {
  await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
  return { success: true };
};

module.exports = {
  createNotification,
  notifyAdmins,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
