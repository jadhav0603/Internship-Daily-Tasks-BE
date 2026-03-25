const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema({
  name: String,
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "chat_users" }],
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "chat_users" }
}, { timestamps: true });

module.exports = mongoose.model("groups", groupSchema);