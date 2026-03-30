// rewardConfig.js
const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema({
  day: Number,
  coins: Number,
});

module.exports = mongoose.model("RewardConfig", rewardSchema);