const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')
const http = require('http')
const { Server } = require('socket.io')


const PORT = process.env.PORT


const authRoutes = require("./routes/auth")
const { socketHandler } = require('./socket/socket')
const messageRoutes = require("./routes/message");


const app = express()
app.use(cors())
app.use(express.json())



//socket io server setup
const server = http.createServer(app)

const io = new Server(server,{
     cors:{
        origin:"*"
    }
}) ;

socketHandler(io)


// routes
app.use("/api/auth", authRoutes)
app.use("/api/messages", messageRoutes);


// calling mongoDB connection function
connectDB()



server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});