const mongoose = require("mongoose");

const rewardHistorySchema = new mongoose.Schema({
  // userId: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "firebaseuser",
  //   required: true
  // },
  userId:{
    type: String, // Firebase UID
    required: true
  },
  day: Number,
  coins: Number,
    status: {
    type: String,
    enum: ["claimed", "pending"], // optional restriction
    default: "claimed"
  },
  claimedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model("RewardClaimed", rewardHistorySchema);