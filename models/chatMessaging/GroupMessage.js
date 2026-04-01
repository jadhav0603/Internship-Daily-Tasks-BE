const mongoose = require("mongoose");

const groupMessageSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "groups"
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "chat_users"
  },
  text: String
}, { timestamps: true });

module.exports = mongoose.model("group_messages", groupMessageSchema);