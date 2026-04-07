const router = require("express").Router();
const Group = require("../../models/chatMessaging/Group");
const Message = require("../../models/chatMessaging/Message");

// CREATE GROUP
router.post("/create", async (req, res) => {
  const { name, members, admin } = req.body;

  try {
    const group = await Group.create({
      name,
      members,
      admin
    });
    res.json(group);
  } catch(err) {
    res.status(500).json({ error: "Failed to create group" });
  }
});

// GET USER GROUPS
router.get("/:userId", async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.params.userId
    })
      .populate("lastMessage")
      .populate("members", "firstName lastName profile email");

    res.json(groups);
  } catch(err) {
    res.status(500).json({ error: "Failed to fetch groups" });
  }
});

// ADD MEMBER
router.put("/add-member/:groupId", async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.groupId,
      { $addToSet: { members: req.body.userId } },
      { new: true }
    );
    res.json(group);
  } catch(err) {
    res.status(500).json({ error: "Failed to add member" });
  }
});

// REMOVE MEMBER
router.put("/remove-member/:groupId", async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.groupId,
      { $pull: { members: req.body.userId } },
      { new: true }
    );
    res.json(group);
  } catch(err) {
    res.status(500).json({ error: "Failed to remove member" });
  }
});

// DELETE GROUP
router.delete("/:groupId", async (req, res) => {
  try {
    await Group.findByIdAndDelete(req.params.groupId);
    await Message.deleteMany({ groupId: req.params.groupId });
    res.json({ message: "Group deleted" });
  } catch(err) {
    res.status(500).json({ error: "Failed to delete group" });
  }
});

module.exports = router;