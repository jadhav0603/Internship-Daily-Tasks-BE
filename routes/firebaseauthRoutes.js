const express = require("express");
const verifyToken = require('../middleware/verifyFirebaseToken')
const User = require('../models/rewardhub/user')

const router = express.Router();

router.post("/verify", verifyToken, async (req, res) => {
  try {
    const { uid,email} = req.user;
    const {name} = req.body

    let user = await User.findOne({ firebaseUID: uid });

    if (!user) {
      user = await User.create({
        firebaseUID: uid,
        name,
        email
      });

      return res.json({
        message: "New user created",
        user,
      });
    }

    return res.json({
      message: "User already exists",
      user,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;