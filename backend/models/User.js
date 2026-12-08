
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Owner or Staff name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50
    },

    // Email used for login
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address"
      ]
    },

    // Stores the bcrypt-hashed password
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    },

    // Defines the user's access level
    role: {
      type: String,
      enum: ["owner", "staff"],
      required: true
    },

    // Allows the Owner to deactivate or reactivate Staff
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Create and export the User model
const User = mongoose.model("User", userSchema);

export default User;
