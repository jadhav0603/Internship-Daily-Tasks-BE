const express = require("express");
const router = express.Router();

const { registerUser, loginUser, changePassword, getCurrentUser,getAllUsers } = require("../../controllers/chatMessaging/authController");
const authMiddleware = require("../../middleware/authMiddleware");



router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/change-password", changePassword)

router.get("/me", authMiddleware, getCurrentUser)

router.get("/users", getAllUsers)





module.exports = router;