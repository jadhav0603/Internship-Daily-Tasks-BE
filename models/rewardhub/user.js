const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      default: "Anonymous",
    },

    email: {
      type: String,
      required: true,
    },

    photoURL: {
      type: String,
      default: "",
    },

    points: {
      type: Number,
      default: 0,
    },

    level: {
      type: Number,
      default: 1,
    },

    streak: {
      type: Number,
      default: 0,
    },

    lastLoginDate: {
      type: Date,
      default: null,
    },

    lastRewardClaim: {
      type: Date,
      default: null,
    },
    streakDay: {
  type: Number,
  default: 1,
},
  },
  {
    timestamps: true, 
  }
);


const User = mongoose.model("FirebaseUser", userSchema);
module.exports = User;