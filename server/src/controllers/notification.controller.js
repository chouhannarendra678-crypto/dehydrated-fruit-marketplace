const notificationService = require('../services/notification.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const getNotifications = async (req, res, next) => {
  try {
    const data = await notificationService.getUserNotifications(req.user._id);
    return successResponse(res, {
      message: 'Notifications fetched successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(
      req.params.id,
      req.user._id
    );
    if (!notification) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Notification not found',
      });
    }
    return successResponse(res, {
      message: 'Notification marked as read',
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);
    return successResponse(res, {
      message: 'All notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
