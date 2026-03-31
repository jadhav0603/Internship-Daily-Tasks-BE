const express = require("express");
const router = express.Router();

const verifyToken = require("../../middleware/verifyFirebaseToken");

const {
  claimReward,
  claimMissionReward,
  getHistory
} = require("../../controllers/rewardhub/historyController");

router.post("/claim-reward", verifyToken, claimReward);
router.post("/claim-mission", verifyToken, claimMissionReward);
router.get("/history", verifyToken, getHistory);


module.exports = router;