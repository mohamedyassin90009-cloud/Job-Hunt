import cloudinary from "../config/cloudinary.js";
import User from "../models/userModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import streamifier from "streamifier";

// Get Connections
export const getSuggestedConnections = catchAsync(async (req, res, next) => {
  const userId = req.user._id;
  const currentUser = await User.findById(userId).select("connections");

  const suggestedUser = await User.find({
    _id: {
      $ne: req.user._id,
      $nin: currentUser.connections,
    },
  })
    .select("name username avatar headline")
    .limit(5);

  res.json(suggestedUser);
});

export const getPublicProfile = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ username: req.params.username }).select(
    "-password"
  );

  if (!user) return next(new AppError("User not found", 404));

  res.json(user);
});

const uploadFromBuffer = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

export const updateProfile = catchAsync(async (req, res, next) => {
  const userId = req.user._id;
  const user = await User.findById(userId);
  if (!user) return next(new AppError("User not found", 404));

  // Upload avatar if present
  if (req.files?.avatar?.[0]) {
    const uploadRes = await uploadFromBuffer(
      req.files.avatar[0].buffer,
      "jobhunt/avatars"
    );
    user.avatar = uploadRes.secure_url;
  }

  // Upload banner if present
  if (req.files?.bannerImg?.[0]) {
    const uploadRes = await uploadFromBuffer(
      req.files.bannerImg[0].buffer,
      "jobhunt/banners"
    );
    user.bannerImg = uploadRes.secure_url;
  }

  // Update other allowed fields
  const allowedUpdates = [
    "name",
    "username",
    "headline",
    "about",
    "skills",
    "location",
    "experience",
    "education",
  ];

  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  await user.save();

  res.status(200).json({
    status: "success",
    user,
  });
});
