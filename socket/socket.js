const Message = require("../models/chatMessaging/Message");
const Group = require("../models/chatMessaging/Group");
const user = require('../models/chatMessaging/user')

let onlineUsers = new Map();

const socketHandler = (io) => {
  io.on("connection", (socket) => {
    
    socket.on("join", async (userId) => {
      onlineUsers.set(userId, socket.id);
      
      try {
        const groups = await Group.find({ members: userId });
        groups.forEach(g => {
          socket.join(g._id.toString());
        });
      } catch (err) {
        console.error("Error joining groups:", err);
      }

      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });

    socket.on("joinGroup", (groupId) => {
      socket.join(groupId);
    });

    socket.on("leaveGroup", (groupId) => {
      socket.leave(groupId);
    });

    // SEND PRIVATE MESSAGE
    socket.on("sendMessage", async ({ senderId, receiverId, text }) => {
      const message = await Message.create({
        sender: senderId,
        receiver: receiverId,
        text,
        status: "sent",
      });

      const receiverSocket = onlineUsers.get(receiverId);
      const senderSocket = onlineUsers.get(senderId);

      if (receiverSocket) {
        message.status = "delivered";
        await message.save();
        io.to(receiverSocket).emit("receiveMessage", message);
      }

      if (senderSocket) {
        io.to(senderSocket).emit("receiveMessage", message);
      }
    });

    // SEND GROUP MESSAGE
    socket.on("sendGroupMessage", async ({ groupId, senderId, text }) => {
      let message = await Message.create({
        groupId,
        sender: senderId,
        text,
        status: "sent",
        readBy: [senderId]
      });

      await Group.findByIdAndUpdate(groupId, { lastMessage: message._id });
      message = await message.populate("sender", "firstName lastName profile");

      io.to(groupId).emit("receiveMessage", message);
    });

    socket.on("seenMessages", async ({ senderId, receiverId, groupId }) => {
      if (groupId) {
        await Message.updateMany(
          { groupId, readBy: { $ne: senderId } },
          { $addToSet: { readBy: senderId } }
        );
        io.to(groupId).emit("messagesSeen", { senderId, groupId });
      } else {
        await Message.updateMany(
          {
            sender: senderId,
            receiver: receiverId,
            status: { $ne: "seen" },
            $or: [ { groupId: { $exists: false } }, { groupId: null } ]
          },
          { status: "seen" }
        );

        const senderSocket = onlineUsers.get(senderId);
        const receiverSocket = onlineUsers.get(receiverId);

        if (senderSocket) {
          io.to(senderSocket).emit("messagesSeen", { senderId });
        }
        if (receiverSocket) {
          io.to(receiverSocket).emit("messagesSeen", { senderId });
        }
      }
    });

    socket.on("typing", ({ receiverId, groupId, senderName }) => {
      if (groupId) {
        socket.to(groupId).emit("typing", { groupId, senderName });
      } else {
        const receiverSocket = onlineUsers.get(receiverId);
        if (receiverSocket) io.to(receiverSocket).emit("typing");
      }
    });

    socket.on("stopTyping", ({ receiverId, groupId }) => {
      if (groupId) {
        socket.to(groupId).emit("stopTyping", { groupId });
      } else {
        const receiverSocket = onlineUsers.get(receiverId);
        if (receiverSocket) io.to(receiverSocket).emit("stopTyping");
      }
    });

    socket.on("disconnect", async () => {
      for (let [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          await user.findByIdAndUpdate(userId, {
            lastSeen: new Date(),
          });
        }
      }
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = { socketHandler };
