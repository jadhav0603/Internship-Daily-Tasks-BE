const express = require("express");
const router = express.Router();
const verifyToken = require("../../middleware/verifyFirebaseToken");
const User = require("../../models/rewardhub/user");

// GET CURRENT USER
router.post("/me", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid || req.user.user_id;

    const user = await User.findOne({ uid });

    const today = new Date().toDateString();

const lastLogin = user.lastLoginDate
  ? new Date(user.lastLoginDate).toDateString()
  : null;

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = yesterday.toDateString();


if (lastLogin === today) {
  console.log("Already logged in today → no streak change");
}


else if (lastLogin === yesterdayStr) {
  user.streak += 1;
}


else {
  user.streak = 1;
}


user.lastLoginDate = new Date();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      uid: user.uid,
      email: user.email,
      points: user.points,
      streak: user.streak,
      lastLoginDate: user.lastLoginDate,
    });

  } catch (err) {
    console.error("🔥 /me error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;