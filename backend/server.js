// Handle synchronous errors (before anything else)
process.on("uncaughtException", (err) => {
  console.error(" UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err.name, err.message);
  process.exit(1);
});

import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start server
(async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });

    // Graceful shutdown when server is terminated (e.g., from Heroku or Docker)
    process.on("SIGTERM", () => {
      console.log(" SIGTERM RECEIVED. Shutting down gracefully...");
      server.close(() => {
        console.log(" Process terminated!");
      });
    });
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
})();

// Handle unhandled promise rejections (like failed DB connection)
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION! Shutting down...");
  console.error(err.name, err.message);
  process.exit(1);
});
