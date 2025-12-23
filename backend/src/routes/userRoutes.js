import express from "express";
import protectRoute from "../middleware/authMiddleware.js";
import {
  getSuggestedConnections,
  getPublicProfile,
  updateProfile,
} from "../controllers/userController.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/suggested", protectRoute, getSuggestedConnections);
router.get("/:username", protectRoute, getPublicProfile);
router.put(
  "/me",
  protectRoute,
  upload.fields([
    { name: "avatar", maxcount: 1 },
    { name: "bannerImg", maxCount: 1 },
  ]),
  updateProfile
);

export default router;
