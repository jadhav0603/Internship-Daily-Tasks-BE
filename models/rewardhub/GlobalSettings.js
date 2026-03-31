const mongoose = require("mongoose");

const missionItemSchema = new mongoose.Schema({
  Mission: String,
  count: Number,
  type: String,
  reward: Number,
  Image: String,
  mission_name: String
}, { _id: false });

const rewardItemSchema = new mongoose.Schema({
  day: Number,
  coins: Number
}, { _id: false });

const globalSettingsSchema = new mongoose.Schema({

  type: {
    type: String,
    required: true,
    enum: ["mission", "reward"]
  },

  config: {
    missions: [missionItemSchema],
    rewards: [rewardItemSchema]
  },


  createdBy: {
    type: Date   
  },

  updatedBy: {
    type: Date
  }

}, { timestamps: true });

module.exports = mongoose.model("GlobalSettings", globalSettingsSchema);