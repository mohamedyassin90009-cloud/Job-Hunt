import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender is required"],
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Recipient is required"],
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate pending requests between same two users
connectionSchema.index(
  { sender: 1, recipient: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

// Optional: auto-clean if a user is deleted (cascade delete)
connectionSchema.pre("remove", async function (next) {
  try {
    const Notification = mongoose.model("Notification");
    await Notification.deleteMany({ relatedUser: this.sender });
    next();
  } catch (err) {
    next(err);
  }
});

const connection = mongoose.model("ConnectionRequest", connectionSchema);
export default connection;
