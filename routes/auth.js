const express = require("express");
const router = express.Router();

const { registerUser, loginUser, changePassword, getCurrentUser } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/change-password", changePassword)

router.get("/me", authMiddleware, getCurrentUser)

module.exports = router;