const mongoose = require("mongoose");

const missionSchema = new mongoose.Schema({
  mission_name: {
    type: String,
    required: true,
    unique: true,
  },
  Mission: String,
  count: Number,
  type: String,
  reward: Number,
  Image: String,
}, { timestamps: true });

const Mission = mongoose.model("rewardhub_mission", missionSchema);
module.exports = Mission
