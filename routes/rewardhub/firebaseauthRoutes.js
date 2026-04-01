const express = require("express");
const verifyToken = require('../../middleware/verifyFirebaseToken')
const User = require('../../models/rewardhub/user')

const router = express.Router();

router.post("/verify", verifyToken, async (req, res) => {
  try {
    const uid = req.user.uid || req.user.user_id;
    const email = req.user.email;
    const name = req.user.name || req.body.name;
    const picture = req.user.picture;

    console.log("verify route UID:", uid);

    let user = await User.findOne({ uid });

    if (!user) {
      user = await User.create({
        uid,
        name: name,
        email,
        photoURL: picture || "",
        streak: 1,
        lastLoginDate: new Date(),
      });

      return res.json(
        // message: "New user created",
        user,
      );
    }

    // streak logic
    const today = new Date().toDateString();

    const lastLogin = user.lastLoginDate
      ? new Date(user.lastLoginDate).toDateString()
      : null;

    if (!lastLogin) {
      user.streak = 1;
    } 
    else if (today === lastLogin) {
      // same day → do nothing
    } 
    else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      if (lastLogin === yesterday.toDateString()) {
        user.streak += 1; // 🔥 continue streak
      } else {
        user.streak = 1; // ❌ streak broken
      }
    }

    // update last login date
    user.lastLoginDate = new Date();

    await user.save();
  

    res.json(
      // message: "User exists",
      user,
    );

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;