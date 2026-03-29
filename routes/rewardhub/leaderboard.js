// routes/rewardhub/leaderboard.js

const express = require("express");
const router = express.Router();
const User = require("../../models/rewardhub/user");


router.get("/", async (req, res) => {
  try {
    const topUsers = await User.find()
      .sort({ points: -1, streak: -1 }) // 🔥 sort by points
      .limit(50)
      .select("email points streak");

    res.json({ leaderboard: topUsers });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;