const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')
const http = require('http')
const { Server } = require('socket.io')

// routes
const userData = require('./routes/userCard/users')
const createContact = require('./routes/contact/contactRoute')
const taskRoutes = require("./routes/dailyTask/dailyTask");

const authRoutes = require("./routes/chatMessaging/auth")
const messageRoutes = require("./routes/chatMessaging/message")
const groupRoutes = require("./routes/chatMessaging/group")
const { socketHandler } = require('./socket/socket')

const firebaseAuthRoutes = require('./routes/rewardhub/firebaseauthRoutes')
const missionProgressRoutes = require('./routes/rewardhub/missionProgress')
const getUserMissions = require('./routes/rewardhub/getUserMissions') 
const rewardRoutes = require('./routes/rewardhub/rewardClaim')
// const userRoutes = require("./routes/rewardhub/userRoutes");
const leaderboardRoute = require("./routes/rewardhub/leaderboard")
const gameRewardRoute = require("./routes/rewardhub/gameReward")
const historyRoutes = require("./routes/rewardhub/claimedHistoryRoutes");



const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT


const server = http.createServer(app)


const io = new Server(server, {
  cors: {
    origin: "*"
  }
})

socketHandler(io)

// Task-1
app.use("/tasks", taskRoutes)
app.use('/users', userData)
app.use('/contact', createContact)
app.use("/uploads", express.static("uploads"))

// task-2
app.use("/api/auth", authRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/groups", groupRoutes)

//task-3
app.use('/api/', firebaseAuthRoutes )
app.use('/api/missions',missionProgressRoutes)
app.use("/api/missions", getUserMissions)
app.use("/api/reward", rewardRoutes)
// app.use("/api/user", userRoutes)
app.use("/api/leaderboard", leaderboardRoute);
app.use("/api/game", gameRewardRoute)
app.use("/api", historyRoutes)

// MongoDB connection call
connectDB()


server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`)
})