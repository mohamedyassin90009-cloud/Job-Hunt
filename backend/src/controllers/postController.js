import cloudinary from "../config/cloudinary.js";
import Post from "../models/postModel.js";
import Notification from "../models/notificationModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { sendCommentNotificationEmail } from "../utils/emailHandlers.js";

// Get Feed Posts
export const getFeedPosts = catchAsync(async (req, res, next) => {
  const limit = Number(req.query.limit) || 20;

  const posts = await Post.find({
    author: { $in: [...req.user.connections, req.user._id] },
  })
    .populate("author", "name username avatar headline")
    .populate("comments.user", "name avatar")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  res.status(200).json(posts);
});

// Create Post
export const createPost = catchAsync(async (req, res, next) => {
  const { content } = req.body;

  if (!content && !req.file) {
    return next(new AppError("Post must include content or image", 400));
  }

  let imageData = null;

  if (req.file) {
    const fileStr = `data:${
      req.file.mimetype
    };base64,${req.file.buffer.toString("base64")}`;

    const uploaded = await cloudinary.uploader.upload(fileStr, {
      folder: "posts",
      transformation: [{ quality: "auto" }],
    });

    imageData = {
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
    };
  }

  const newPost = await Post.create({
    author: req.user._id,
    content,
    image: imageData,
  });
  res.status(201).json({
    status: "success",
    message: "Post created successfully",
    post: newPost,
  });
});

// Delete Post
export const deletePost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) return next(new AppError("Post not found", 404));

  // ✅ Check authorization
  if (post.author.toString() !== req.user._id.toString()) {
    return next(
      new AppError("You are not authorized to delete this post", 403)
    );
  }

  // ✅ Delete image from Cloudinary (if exists)
  if (post.image?.public_id) {
    try {
      await cloudinary.uploader.destroy(post.image.public_id);
    } catch (err) {
      console.error("Error deleting Cloudinary image:", err);
    }
  }

  await post.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Post deleted successfully",
  });
});

// Get Post by Id
export const getPostById = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id)
    .populate("author", "name username avatar headline")
    .populate("comments.user", "name username avatar");

  if (!post) return next(new AppError("Post not found", 404));

  res.status(200).json({
    status: "success",
    post,
  });
});

// Create Comment
export const createComment = catchAsync(async (req, res, next) => {
  const { content } = req.body;
  if (!content) return next(new AppError("Comment cannot be empty", 400));

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { user: req.user._id, content } } },
    { new: true }
  )
    .populate("author", "name email username headline avatar")
    .populate("comments.user", "name username avatar");

  if (!post) return next(new AppError("Post not found", 404));

  // Create notification if not own post
  if (post.author._id.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: post.author,
      type: "comment",
      relatedUser: req.user._id,
      relatedPost: post._id,
    });

    // Send email (optional)
    // try {
    //   const postUrl = `${process.env.CLIENT_URL}/post/${post._id}`;
    //   await sendCommentNotificationEmail(
    //     post.author.email,
    //     post.author.name,
    //     req.user.name,
    //     postUrl,
    //     content
    //   );
    // } catch (err) {
    //   console.log("Email notification failed:", err.message);
    // }
  }

  res.status(201).json({
    status: "success",
    message: "Comment added successfully",
    post,
  });
});

export const likePost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) return next(new AppError("Post not found", 404));

  const userId = req.user._id.toString();
  const hasLiked = post.likes.some((id) => id.toString() === userId);

  if (hasLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== userId);
  } else {
    post.likes.push(req.user._id);

    // Send notification to post owner if not same user
    if (post.author.toString() !== userId) {
      await Notification.create({
        recipient: post.author,
        type: "like",
        relatedUser: req.user._id,
        relatedPost: post._id,
      });
    }
  }

  await post.save();

  res.status(200).json({
    status: "success",
    message: hasLiked ? "Post unliked" : "Post liked",
    likes: post.likes.length,
  });
});
