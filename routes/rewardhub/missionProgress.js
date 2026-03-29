const express = require("express");
const router = express.Router();
const verifyToken = require("../../middleware/verifyFirebaseToken");

const User = require("../../models/rewardhub/user");
const Mission = require("../../models/rewardhub/mission");
const UserMission = require("../../models/rewardhub/userMission");


router.post("/", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid;

    const user = await User.findOne({ uid });
    const missions = await Mission.find();

    let userMission = await UserMission.findOne({ userId: user._id });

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



// router.post("/complete/:missionId", verifyToken, async (req, res) => {
//   try {
//     const uid = req.user.uid;

//     const mission = await Mission.findById(req.params.missionId);

//     if (!mission) return res.status(404).json({ message: "Mission not found" });

//     let userMission = await UserMission.findOne({
//       userId: uid,
//       missionId: mission._id,
//     });

//     if (!userMission) {
//       userMission = await UserMission.create({
//         userId: uid,
//         missionId: mission._id,
//         progress: 1,
//       });
//     } else {
//       userMission.progress += 1;
//     }

//     // ✅ Check completed
//     if (userMission.progress >= mission.count) {
//       userMission.completed = true;

//       // 🎁 Give reward
//       const user = await User.findOne({ uid });
//       user.points += mission.reward;
//       await user.save();
//     }

//     await userMission.save();

//     res.json({
//       message: "Mission updated",
//       userMission,
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error updating mission" });
//   }
// });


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

    missions.forEach((mission) => {
      let existing = userMission.missions.find(
        (m) => m.missionId.toString() === mission._id.toString()
      );

      if (!existing) {
        existing = {
          missionId: mission._id,
          progress: 0,
          completed: false,
          lastUpdated: null, // ✅ ADD THIS FIELD
        };
        userMission.missions.push(existing);
      }

      if (existing.completed) return;

      // 🚫 Prevent duplicate update same day
      const lastUpdated = existing.lastUpdated
        ? new Date(existing.lastUpdated).toDateString()
        : null;

      if (lastUpdated === today) return;

      // =========================
      // 🔥 MAIN LOGIC START
      // =========================

      // ✅ DAILY + WEEKLY CLAIM (same action)
      if (action === "CLAIM_DAILY") {
        
        // 🔥 DAILY MISSIONS
        if (mission.type === "Daily") {
           existing.progress = Math.min(existing.progress + 1, mission.count);
        }

        // 🔥 WEEKLY MISSIONS
        if (mission.type === "Weekly") {
          existing.progress = Math.min(existing.progress + 1, mission.count);
        }

        // 🔥 STREAK MISSIONS
        if (mission.mission_name.includes("Streak")) {
           existing.progress = Math.min(existing.progress + 1, mission.count);
        }

        existing.lastUpdated = new Date(); // ✅ mark updated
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