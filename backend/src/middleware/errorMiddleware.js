import AppError from "../utils/appError.js";

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // Development Mode → show full details
  if (process.env.NODE_ENV === "development") {
    console.error(" Error:", err);
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      // stack: err.stack,   // comment this out to hide stack
      // error: err          // remove this to hide error object
    });
  }

  // Production Mode → show only safe message
  if (process.env.NODE_ENV === "production") {
    // Operational, trusted error (AppError)
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }

    // Programming or unknown error → generic message
    console.error(" ERROR:", err);
    return res.status(500).json({
      status: "error",
      message: "Something went wrong!",
    });
  }

  // Default (fallback)
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
  });
};
