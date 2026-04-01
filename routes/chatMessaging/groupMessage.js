const router = require("express").Router();
const GroupMessage = require("../models/GroupMessage");

// GET GROUP CHAT
router.get("/:groupId", async (req, res) => {
  const msgs = await GroupMessage.find({
    groupId: req.params.groupId
  }).sort({ createdAt: 1 });

  res.json(msgs);
});

module.exports = router;