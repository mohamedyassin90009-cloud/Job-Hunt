import User from "../models/userModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import sendTokenResponse from "../utils/sendTokenResponse.js";
import { sendWelcomeEmail } from "../utils/emailHandlers.js";

// Register
export const register = catchAsync(async (req, res, next) => {
  const { name, username, email, password } = req.body;

  if (!name || !email || !password)
    return next(new AppError("Please provide name, email, and password", 400));

  // Check for duplicate email
  const existingUser = await User.findOne({ email });
  if (existingUser) return next(new AppError("Email already registered", 400));

  // Create new user (Mongoose schema will validate fields)
  const user = await User.create({ name, username, email, password });

  sendTokenResponse(user, 201, res);

  res.status(201).json({
    status: "success",
    message: "User registered successfully",
  });

  // Send welcome email asynchronously (non-blocking)
  const profileUrl = `${process.env.CLIENT_URL}/profile/${user.username}`;

  sendWelcomeEmail(user.email, user.name, profileUrl).catch((error) =>
    console.error("❌ Error sending welcome email:", error.message)
  );
});

// Login
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password)
    return next(new AppError("Please provide email and password.", 400));

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.isPasswordCorrect(password)))
    return next(new AppError("Invalid credentials.", 401));

  sendTokenResponse(user, 200, res);
});

// Logout
export const logout = catchAsync(async (req, res) => {
  // Overwrite JWT cookie to expire immediately
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });

  res
    .status(200)
    .json({ status: "success", message: "Logged out successfully" });
});

// Get Profile
export const getProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new AppError("User not found", 404));
  }
  res.status(200).json({
    status: "success",
    user,
  });
});
