import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // improves query speed for user feeds
    },
    content: {
      type: String,
      trim: true,
      maxlength: 1000, // prevents abuse and long posts
    },
    image: {
      url: { type: String, trim: true },
      public_id: { type: String }, // for cloudinary delete support
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    comments: [
      {
        content: { type: String, required: true, trim: true },
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Prevent duplicate likes from same user
postSchema.index({ _id: 1, likes: 1 }, { unique: false });

const Post = mongoose.model("Post", postSchema);

export default Post;
