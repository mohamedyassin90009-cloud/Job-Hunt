import express from "express";
import protectRoute from "../middleware/authMiddleware.js";
import {
  getFeedPosts,
  createPost,
  deletePost,
  getPostById,
  createComment,
  likePost,
} from "../controllers/postController.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protectRoute);

router.route("/").get(getFeedPosts).post(upload.single("image"), createPost);
router.route("/:id").get(getPostById).delete(deletePost);
router.post("/:id/comment", createComment);
router.post("/:id/like", likePost);

export default router;
