import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please tell us your name!"],
      trim: true,
    },
    username: {
      type: String,
      required: [true, "Please tell us your username"],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email!"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (val) =>
          /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(val),
        message: "Please provide a valid email!",
      },
    },
    password: {
      type: String,
      required: [true, "Please provide a password!"],
      minlength: [8, "Password must be at least 8 characters long!"],
      select: false,
    },
    avatar: {
      type: String,
      default: "/avatar.png",
    },
    bannerImg: {
      type: String,
      default: "/banner.png",
    },
    headline: {
      type: String,
      default: "JobHunt User",
    },
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.every((s) => typeof s === "string"),
        message: "Skills must be an array of strings.",
      },
    },
    location: {
      type: String,
      default: "Earth",
    },
    about: {
      type: String,
      default: "",
    },
    experience: [
      {
        title: { type: String, trim: true },
        company: { type: String, trim: true },
        startDate: { type: Date },
        endDate: { type: Date },
        description: { type: String, trim: true },
      },
    ],
    education: [
      {
        school: { type: String, trim: true },
        fieldOfStudy: { type: String, trim: true },
        startYear: { type: Number },
        endYear: { type: Number },
      },
    ],
    connections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered and stored passwords
userSchema.methods.isPasswordCorrect = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

//  Optional: Remove sensitive fields when converting to JSON
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model("User", userSchema);

export default User;
