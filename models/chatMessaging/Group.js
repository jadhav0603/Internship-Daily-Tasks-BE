const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "chat_users" }],
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "chat_users" },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "messages" }
}, { timestamps: true });

module.exports = mongoose.model("groups", groupSchema);