import express from "express";
import protectRoute from "../middleware/authMiddleware.js";
import {
  getUserNotifications,
  markNotificationAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

router.use(protectRoute);

router.route("/").get(getUserNotifications);

router.route("/:id/read").patch(markNotificationAsRead);

router.route("/:id").delete(deleteNotification);

export default router;
