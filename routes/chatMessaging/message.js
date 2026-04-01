const router = require("express").Router();
const mongoose = require('mongoose')
const Message = require('../../models/chatMessaging/Message')


router.get("/unread/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const messages = await Message.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(userId),
          status: { $ne: "seen" },
        },
      },
      {
        $group: {
          _id: "$sender",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(messages);
  } catch (err) {
    console.log("UNREAD ERROR:", err); 
    res.status(500).json({ message: "Error fetching unread count" });
  }
});




router.get("/:userId/:otherUserId", async (req, res) => {
  const { userId, otherUserId } = req.params;

  try {
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Error fetching messages" });
  }
});




router.delete("/clear/:userId/:otherUserId", async (req, res) => {
  const { userId, otherUserId } = req.params;

  try {
    await Message.deleteMany({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    });

    res.json({ message: "Chat cleared" });
  } catch (err) {
    res.status(500).json({ message: "Error clearing chat" });
  }
});





module.exports = router;