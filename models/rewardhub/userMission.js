const mongoose = require("mongoose");

const missionProgressSchema = new mongoose.Schema({
  missionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "rewardhub_mission",
    required: true,
  },

  progress: {
    type: Number,
    default: 0,
  },

  completed: {
    type: Boolean,
    default: false,
  },

  completedAt: {
    type: Date,
    default: null,
  },

  claimed: {
    type: Boolean,
    default: false,
  },
});

const userMissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FirebaseUser",
      required: true,
      unique: true, //one user = one doc
    },

    missions: {
      type: [missionProgressSchema],
      default: [], 
    },
    lastUpdated: {
  type: Date,
  default: null,
}
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserMission", userMissionSchema);