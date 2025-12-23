import { sendConnectionAcceptedEmail } from "../utils/emailHandlers.js";
import connection from "../models/connectionModel.js";
import Notification from "../models/notificationModel.js";
import User from "../models/userModel.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";

// Send a connection request

export const sendConnectionRequest = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const senderId = req.user._id;

  if (senderId.toString() === userId)
    return next(new AppError("You cannot send a request to yourself", 400));

  if (req.user.connections.includes(userId))
    return next(new AppError("You are already connected", 400));

  const existingRequest = await connection.findOne({
    sender: senderId,
    recipient: userId,
    status: "pending",
  });

  if (existingRequest)
    return next(new AppError("A connection request already exists", 400));

  await connection.create({ sender: senderId, recipient: userId });

  res.status(201).json({
    status: "success",
    message: "Connection request sent successfully",
  });
});

// Accept a connection request

export const acceptConnectionRequest = catchAsync(async (req, res, next) => {
  const { requestId } = req.params;
  const userId = req.user._id;

  const request = await connection
    .findById(requestId)
    .populate("sender", "name email username")
    .populate("recipient", "name username");

  if (!request) return next(new AppError("Connection request not found", 404));

  if (request.recipient._id.toString() !== userId.toString())
    return next(new AppError("Not authorized to accept this request", 403));

  if (request.status !== "pending")
    return next(new AppError("This request has already been processed", 400));

  request.status = "accepted";
  await request.save();

  // Make both users connected
  await Promise.all([
    User.findByIdAndUpdate(request.sender._id, {
      $addToSet: { connections: userId },
    }),
    User.findByIdAndUpdate(userId, {
      $addToSet: { connections: request.sender._id },
    }),
  ]);

  await Notification.create({
    recipient: request.sender._id,
    type: "connectionAccepted",
    relatedUser: userId,
  });

  res.status(200).json({
    status: "success",
    message: "Connection accepted successfully",
  });

  // Send email notification (non-blocking)
  const senderEmail = request.sender.email;
  const senderName = request.sender.name;
  const recipientName = request.recipient.name;
  const profileUrl = `${process.env.CLIENT_URL}/profile/${request.recipient.username}`;

  sendConnectionAcceptedEmail(
    senderEmail,
    senderName,
    recipientName,
    profileUrl
  ).catch((err) => console.error("Email sending failed:", err));
});

// Reject a connection request

export const rejectConnectionRequest = catchAsync(async (req, res, next) => {
  const { requestId } = req.params;
  const userId = req.user._id;

  const request = await connection.findById(requestId);
  if (!request) return next(new AppError("Request not found", 404));

  if (request.recipient.toString() !== userId.toString())
    return next(new AppError("Not authorized to reject this request", 403));

  if (request.status !== "pending")
    return next(new AppError("This request has already been processed", 400));

  request.status = "rejected";
  await request.save();

  res.status(200).json({
    status: "success",
    message: "Connection request rejected",
  });
});

// Get all pending requests for logged-in user

export const getConnectionRequests = catchAsync(async (req, res, next) => {
  const userId = req.user._id;

  const requests = await connection
    .find({
      recipient: userId,
      status: "pending",
    })
    .populate("sender", "name username profilePicture headline connections");

  res.status(200).json({
    status: "success",
    count: requests.length,
    requests,
  });
});

// Get all user connections

export const getUserConnections = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id).populate(
    "connections",
    "name username profilePicture headline connections"
  );

  if (!user) return next(new AppError("User not found", 404));

  res.status(200).json({
    status: "success",
    count: user.connections.length,
    connections: user.connections,
  });
});

// Remove a connection between users

export const removeConnection = catchAsync(async (req, res, next) => {
  const myId = req.user._id;
  const { userId } = req.params;

  await Promise.all([
    User.findByIdAndUpdate(myId, { $pull: { connections: userId } }),
    User.findByIdAndUpdate(userId, { $pull: { connections: myId } }),
  ]);

  res.status(200).json({
    status: "success",
    message: "Connection removed successfully",
  });
});

// Get connection status between current user and target

export const getConnectionStatus = catchAsync(async (req, res, next) => {
  const targetUserId = req.params.userId;
  const currentUserId = req.user._id;

  const currentUser = req.user;

  if (currentUser.connections.includes(targetUserId))
    return res.json({ status: "connected" });

  const pendingRequest = await connection.findOne({
    $or: [
      { sender: currentUserId, recipient: targetUserId },
      { sender: targetUserId, recipient: currentUserId },
    ],
    status: "pending",
  });

  if (pendingRequest) {
    if (pendingRequest.sender.toString() === currentUserId.toString())
      return res.json({ status: "pending" });
    else return res.json({ status: "received", requestId: pendingRequest._id });
  }

  res.json({ status: "not_connected" });
});
