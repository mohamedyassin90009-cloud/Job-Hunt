import jwt from "jsonwebtoken";

const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });

  user.password = undefined; // Hide password in response

  res.status(statusCode).json({
    status: "success",
    token,
    user,
  });
};

export default sendTokenResponse;
