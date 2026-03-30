const express = require("express");
const router = express.Router();
const verifyToken = require("../../middleware/verifyFirebaseToken");
const User = require("../../models/rewardhub/user");


router.post("/earn", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid;
    const { coins } = req.body;

    console.log(`Earning request: UID=${uid}, Coins=${coins}`);

    // ❌ validation
    if (!coins || coins <= 0) {
      return res.status(400).json({ message: "Invalid coins" });
    }

    // 🔍 user find
    const user = await User.findOne({ uid });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 💰 update coins
    user.points = (user.points || 0) + coins;

    await user.save();

    // ✅ response
    res.status(200).json({
      message: `🎉 You earned ${coins} coins!`,
      points: user.points,
      earned: coins,
    });

  } catch (err) {
    console.error("GAME EARN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;