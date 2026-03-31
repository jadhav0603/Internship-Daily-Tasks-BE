const mongoose = require("mongoose");

const User = require("../../models/rewardhub/user");
const Mission = require("../../models/rewardhub/mission");
const UserMission = require("../../models/rewardhub/userMission");
const RewardHistory = require("../../models/rewardhub/rewardClaimed");
const MissionHistory = require("../../models/rewardhub/missionClaimed")
const GlobalSettings = require("../../models/rewardhub/GlobalSettings");



// =============================
// ✅ UPDATE MISSION PROGRESS (FIXED)
// =============================
const updateMissionProgress = async (user, session) => {
  const missions = await Mission.find().session(session);

  let userMission = await UserMission.findOne({ userId: user._id }).session(session);

  if (!userMission) {
    const created = await UserMission.create([{
      userId: user._id,
      missions: []
    }], { session });

    userMission = created[0];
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

    // 🎯 DAILY CLAIM → based on streak
    if (mission.mission_name.startsWith("DailyClaim")) {
      existing.progress = user.streak;
    }

    // 🔥 STREAK MISSIONS
    if (mission.mission_name.includes("Streak")) {
      existing.progress = user.streak;
    }

    // ✅ COMPLETE CHECK
    existing.completed = existing.progress >= mission.count;
  });

  await userMission.save({ session });
};


// =============================
// ✅ CLAIM REWARD (FINAL FIXED)
// =============================
exports.claimReward = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.uid;
    const { day } = req.body;

    if (!day) {
      await session.abortTransaction();
      return res.status(400).json({ msg: "Day is required" });
    }

    // ✅ FIND USER
    const user = await User.findOne({ uid: userId }).session(session);

    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ msg: "User not found" });
    }

    // ✅ DAILY CLAIM CHECK
    const today = new Date().toDateString();
    const lastClaim = user.lastRewardClaim
      ? new Date(user.lastRewardClaim).toDateString()
      : null;

    if (today === lastClaim) {
      await session.abortTransaction();
      return res.status(400).json({ msg: "Already claimed today" });
    }

    // ✅ STREAK LOGIC (FIXED)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    if (lastClaim === yesterdayStr) {
      user.streak += 1;
    } else {
      user.streak = 1; // 🔥 RESET if skipped
    }

    user.lastRewardClaim = new Date();

    // ✅ GET REWARD CONFIG
    const rewardConfig = await GlobalSettings.findOne({ type: "reward" }).session(session);

    if (!rewardConfig || !rewardConfig.config?.rewards) {
      await session.abortTransaction();
      return res.status(500).json({ msg: "Reward config missing" });
    }

    const reward = rewardConfig.config.rewards.find(r => r.day === day);

    if (!reward) {
      await session.abortTransaction();
      return res.status(400).json({ msg: "Invalid reward day" });
    }

    // ✅ SAVE REWARD HISTORY
    await RewardHistory.create([{
      userId,
      day,
      coins: reward.coins,
      status: "claimed"
    }], { session });

    // ✅ UPDATE USER POINTS
    user.points += reward.coins;

    await user.save({ session });

    // ✅ UPDATE MISSIONS (FIXED)
    await updateMissionProgress(user, session);

    await session.commitTransaction();
    session.endSession();

    res.json({
      msg: "Reward claimed",
      coins: reward.coins,
      streak: user.streak,
      points: user.points
    });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("🔥 CLAIM ERROR:", err);
    res.status(500).json({ msg: err.message });
  }
};






exports.claimMissionReward = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { missionId } = req.body;

    if (!missionId) {
      return res.status(400).json({ message: "Mission ID required" });
    }

    // ✅ FIND USER
    const user = await User.findOne({ uid: userId });
   console.log("User found for mission claim:", userId, !!user);
   
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ FIND USER MISSION (PROGRESS DATA)
    const userMission = await UserMission.findOne({ userId: user._id });

    if (!userMission) {
      return res.status(404).json({ message: "User mission not found" });
    }

    const missionData = userMission.missions.find(
      (m) => m.missionId.toString() === missionId
    );

    if (!missionData) {
      return res.status(404).json({ message: "Mission not found for user" });
    }

    // ❌ NOT COMPLETED
    if (!missionData.completed) {
      return res.status(400).json({ message: "Mission not completed yet" });
    }

    // ❌ ALREADY CLAIMED
    if (missionData.status === "claimed") {
      return res.status(400).json({ message: "Already claimed" });
    }

    // ✅ GET MISSION CONFIG (reward)
    const mission = await Mission.findById(missionId);

    if (!mission) {
      return res.status(404).json({ message: "Mission config not found" });
    }

    const alreadyClaimed = await MissionHistory.findOne({
  userId,
  missionName: mission.mission_name
});

if (alreadyClaimed) {
  return res.status(400).json({ message: "Already claimed" });
}

    // ✅ GIVE REWARD
    user.points += mission.reward;
    await user.save();

    // ✅ UPDATE USER MISSION
    missionData.status = "claimed";

    await userMission.save();

    // ✅ SAVE HISTORY 🔥
    await MissionHistory.create({
      userId: userId,
      missionName: mission.mission_name,
      coins: mission.reward,
      target:mission.count,
      progress:mission.count,
      status: "claimed",
      completed: true,
      completedAt: new Date(),
      claimedAt: new Date(),
    });

    res.json({
      message: "Mission reward claimed 🎉",
      coins: mission.reward,
      points: user.points,
    });

  } catch (err) {
    console.error("🔥 CLAIM MISSION ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


// =============================
// ✅ GET USER HISTORY (OPTIONAL)
// =============================
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.uid;

    const rewards = await RewardHistory.find({ userId }).sort({ claimedAt: -1 });

    res.json({ rewards });

  } catch (err) {
    res.status(500).json({ msg: "Error fetching history" });
  }
};