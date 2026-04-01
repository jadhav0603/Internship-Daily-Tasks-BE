const router = require("express").Router();
const Group = require("../models/Group");

// CREATE GROUP
router.post("/create", async (req, res) => {
  const { name, members, admin } = req.body;

  const group = await Group.create({
    name,
    members,
    admin
  });

  res.json(group);
});

// GET USER GROUPS
router.get("/:userId", async (req, res) => {
  const groups = await Group.find({
    members: req.params.userId
  });

  res.json(groups);
});

module.exports = router;