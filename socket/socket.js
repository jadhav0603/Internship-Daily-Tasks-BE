const Message = require("../models/chatMessaging/Message");
const user = require('../models/chatMessaging/user')

let onlineUsers = new Map();

const socketHandler = (io) => {
  io.on("connection", (socket) => {
    socket.on("join", (userId) => {
      onlineUsers.set(userId, socket.id);
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });

    // SEND MESSAGE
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

socket.on("seenMessages", async ({ senderId, receiverId }) => {
  await Message.updateMany(
    {
      sender: senderId,
      receiver: receiverId,
      status: { $ne: "seen" },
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
});


//     socket.on("messagesSeen", ({ senderId }) => {
//   setMessages((prev) =>
//     prev.map((m) =>
//       m.sender.toString() === senderId ? { ...m, status: "seen" } : m
//     )
//   );
// });

    socket.on("typing", ({ receiverId }) => {
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) io.to(receiverSocket).emit("typing");
    });

    socket.on("stopTyping", ({ receiverId }) => {
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) io.to(receiverSocket).emit("stopTyping");
    });


    socket.on("sendGroupMessage", async ({ groupId, senderId, text }) => {
  const msg = await GroupMessage.create({
    groupId,
    sender: senderId,
    text
  });

  io.emit("receiveGroupMessage", msg);
});

    // socket.on("disconnect", () => {
    //   for (let [key, value] of onlineUsers.entries()) {
    //     if (value === socket.id) onlineUsers.delete(key);
    //   }
    //   io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    // });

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
