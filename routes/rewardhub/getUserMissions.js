const express = require("express");
const router = express.Router();

const User = require("../../models/rewardhub/user");
const Mission = require("../../models/rewardhub/mission");
const UserMission = require("../../models/rewardhub/userMission");

router.get("/user-missions/:uid", async (req, res) => {
  try {
    const { uid } = req.params;

    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ message: "User not found" });

    const missions = await Mission.find();

    const result = [];

    for (let mission of missions) {
      let userMission = await UserMission.findOne({
        userId: user._id,
        missionId: mission._id,
      });

      if (!userMission) {
        userMission = {
          progress: 0,
          completed: false,
        };
      }

      result.push({
        ...mission.toObject(),
        progress: userMission.progress || 0,
        completed: userMission.completed || false,
      });
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching missions" });
  }
});

module.exports = router;