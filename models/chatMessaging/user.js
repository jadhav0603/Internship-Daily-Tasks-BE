const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    lastSeen: {
    type: Date,
    default: Date.now,
    }
  },
  { timestamps: true }
);


const user = mongoose.model("chat_users", userSchema);
module.exports = user;  