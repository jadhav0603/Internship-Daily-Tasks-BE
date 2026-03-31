const mongoose = require("mongoose");

const missionHistorySchema = new mongoose.Schema({
  // userId: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "firebaseuser",
  //   required: true
  // },

  userId:{
    type: String, // Firebase UID
    required: true
  },

  missionName: {
    type: String,
    required: true
  },

  progress: {
    type: Number,
    default: 0
  },

  target: {
    type: Number,
    required: true
  },

  // ✅ new fields
  coins: {
    type: Number, // reward coins
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "completed", "claimed"],
    default: "pending"
  },

  completed: {
    type: Boolean,
    default: false
  },

  completedAt: {
    type: Date
  },

  claimedAt: {
    type: Date
  }

}, { timestamps: true });

module.exports = mongoose.model("MissionClaimed", missionHistorySchema);