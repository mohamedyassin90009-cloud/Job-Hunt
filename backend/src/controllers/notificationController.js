import Notification from "../models/notificationModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";

//  Get all notifications for logged-in user
export const getUserNotifications = catchAsync(async (req, res, next) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .populate("relatedUser", "name username profilePicture")
    .populate("relatedPost", "content image")
    .lean(); // improves performance for read-only queries

  res.status(200).json({
    status: "success",
    results: notifications.length,
    notifications,
  });
});

//  Mark a single notification as read
export const markNotificationAsRead = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: req.user._id },
    { read: true },
    { new: true }
  );

  if (!notification) {
    return next(new AppError("Notification not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Notification marked as read",
    notification,
  });
});

//  Delete a notification
export const deleteNotification = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const deleted = await Notification.findOneAndDelete({
    _id: id,
    recipient: req.user._id,
  });

  if (!deleted) {
    return next(new AppError("Notification not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Notification deleted successfully",
  });
});
