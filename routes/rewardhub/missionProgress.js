const express = require("express");
const router = express.Router();
const verifyToken = require("../../middleware/verifyFirebaseToken");

const User = require("../../models/rewardhub/user");
const Mission = require("../../models/rewardhub/mission");
const UserMission = require("../../models/rewardhub/userMission");

// ✅ GET MISSIONS
router.post("/", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid;

    const user = await User.findOne({ uid });
    const missions = await Mission.find();

    let userMission = await UserMission.findOne({ userId: user._id })
      .populate("missions.missionId");

    if (!userMission) {
      userMission = await UserMission.create({
        userId: user._id,
        missions: [],
      });
    }

    res.json({ userMission, missions });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});


// ✅ UPDATE PROGRESS
router.post("/progress", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid;
    const { action } = req.body;

    const user = await User.findOne({ uid });
    const missions = await Mission.find();

    let userMission = await UserMission.findOne({ userId: user._id });

    if (!userMission) {
      userMission = await UserMission.create({
        userId: user._id,
        missions: [],
      });
    }

    if (!userMission.missions) userMission.missions = [];

    const today = new Date().toDateString();

    // 🚫 Prevent duplicate claim per day
    if (action === "CLAIM_DAILY") {
      const lastClaim = user.lastRewardClaim
        ? new Date(user.lastRewardClaim).toDateString()
        : null;

      if (lastClaim === today) {
        return res.json({ message: "Already updated today" });
      }
    }

    // 🔥 MAIN LOOP
    missions.forEach((mission) => {
      let existing = userMission.missions.find(
        (m) => m.missionId.toString() === mission._id.toString()
      );

      // 🆕 Create if not exists
      if (!existing) {
        existing = {
          missionId: mission._id,
          progress: 0,
          completed: false,
        };
        userMission.missions.push(existing);
      }

      if (existing.completed) return;

      // =========================
      // 🎯 ACTION LOGIC
      // =========================
      if (action === "CLAIM_DAILY") {

        // 🔥 STREAK MISSIONS (PRIORITY FIRST)
        if (mission.mission_name.includes("Streak")) {
          existing.progress = user.streak;
        }

        // 🔥 DAILY MISSIONS (EXCLUDE STREAK)
        else if (mission.type === "Daily") {
          existing.progress = Math.min(
            existing.progress + 1,
            mission.count
          );
        }

        // 🔥 WEEKLY MISSIONS
        else if (mission.type === "Weekly") {
          existing.progress = Math.min(
            existing.progress + 1,
            mission.count
          );
        }
      }

      // =========================
      // ✅ COMPLETE CHECK
      // =========================
      if (existing.progress >= mission.count) {
        existing.progress = mission.count;
        existing.completed = true;
        existing.completedAt = new Date();
      }
    });

    await userMission.save();

    res.json({ userMission });

  } catch (err) {
    console.error("🔥 ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;