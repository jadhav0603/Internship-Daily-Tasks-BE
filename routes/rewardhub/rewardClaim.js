const express = require("express");
const verifyToken = require("../../middleware/verifyFirebaseToken");
const User = require("../../models/rewardhub/user");
const UserMission = require("../../models/rewardhub/userMission");
const Mission = require("../../models/rewardhub/mission");
const RewardConfig = require("../../models/rewardhub/rewardConfig");
// const globalConfig = require("../../models/rewardhub/GlobalSettings")

// const getConfig = async (type, key) => {
//   const doc = await globalConfig.findOne({ type });
//   return doc?.data?.[key] || [];
// };

// const RewardConfig = getConfig("reward", "rewards")
// const Mission = getConfig("mission", "missions")

const router = express.Router();

router.post("/claim", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid || req.user.user_id;

    console.log("👉 UID from token:", uid);

    // 🔍 FIND USER
    const user = await User.findOne({ uid });
    console.log("👉 User from DB:", user);

    if (!user) {
      console.log("❌ User not found");
      return res.status(404).json({ message: "User not found" });
    }

    const today = new Date().toDateString();

    const lastClaim = user.lastRewardClaim
      ? new Date(user.lastRewardClaim).toDateString()
      : null;

    console.log("👉 Today:", today);
    console.log("👉 Last Claim:", lastClaim);

    // ❌ Already claimed today
    if (today === lastClaim) {
      console.log("⚠️ Already claimed today");
      return res.status(400).json({
        message: "Reward already claimed today",
      });
    }

    // ✅ GIVE REWARD
    const rewardPoints = 10;
    user.points += rewardPoints;

    console.log("🎁 Points after reward:", user.points);

    // 🔥 STREAK LOGIC
    const lastLogin = user.lastLoginDate
      ? new Date(user.lastLoginDate).toDateString()
      : null;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    console.log("👉 Last Login:", lastLogin);
    console.log("👉 Yesterday:", yesterday.toDateString());

    if (lastLogin === yesterday.toDateString()) {
      user.streak += 1;
      console.log("🔥 Streak continued:", user.streak);
    } else {
      user.streak = 1;
      console.log("❌ Streak reset:", user.streak);
    }

    user.lastLoginDate = new Date();
    user.lastRewardClaim = new Date();

    await user.save();
    console.log("✅ User updated");

    // 🔥 MISSIONS UPDATE
    const missions = await Mission?.find();
    console.log("👉 Total missions:", missions.length);

    let userMission = await UserMission.findOne({ userId: user._id });

    if (!userMission) {
      console.log("👉 Creating new userMission");
      userMission = await UserMission.create({
        userId: user._id,
        missions: [],
      });
    }


    missions.forEach((mission) => {
  let existing = userMission.missions.find(
    (m) => m.missionId.toString() === mission._id.toString()
  );

  if (!existing) {
    existing = {
      missionId: mission._id,
      progress: 0,
      completed: false,
    };
    userMission.missions.push(existing);
  }

  // 🎯 DAILY CLAIM BASED ON STREAK
  if (mission.mission_name.startsWith("DailyClaim")) {
    existing.progress = user.streak;
  }

  // 🔥 STREAK MISSIONS
  if (mission.mission_name.includes("Streak")) {
    existing.progress = user.streak;
  }

  // ✅ COMPLETE CHECK
  if (existing.progress >= mission.count) {
    existing.completed = true;
  } else {
    existing.completed = false;
  }
});

    await userMission.save();
    console.log("✅ UserMission updated");

    res.json({
      message: "Reward claimed successfully 🎉",
      points: user.points,
      streak: user.streak,
    });

  } catch (err) {
    console.error("🔥 ERROR in claim route:", err);
    res.status(500).json({ message: err.message });
  }
});




router.post("/status", verifyToken, async (req, res) => {
  const uid = req.user.uid;
  const user = await User.findOne({ uid });

  console.log("/status route ", {uid, user})
  const today = new Date().toDateString();
  const lastClaim = user.lastRewardClaim
    ? new Date(user.lastRewardClaim).toDateString()
    : null;

  const rewards = await RewardConfig.find().sort({ day: 1 });

  res.json({
    claimed: lastClaim === today,
    currentDay: user.streakDay,
    rewards,
    lastClaimDate: user.lastRewardClaim,
  });
});

module.exports = router;