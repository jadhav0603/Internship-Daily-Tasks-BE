const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')
const http = require('http')
const { Server } = require('socket.io')


const PORT = process.env.PORT


const authRoutes = require("./routes/auth")


const app = express()
app.use(cors())
app.use(express.json())



//socket io server setup
const server = http.createServer(app)
const io = new Server(server)

io.on('connection', (socket)=>{
    console.log("user connected : ", socket.id)
    
    socket.on('message', (data)=>{
        console.log("message received : ", data)

        io.emit('message', data)
    })

    socket.on('disconnect', ()=>{
        console.log("user disconnected : ", socket.id)
    })
})



// routes
app.use("/api/auth", authRoutes)


// calling mongoDB connection function
connectDB()



app.listen(PORT, ()=>{
    console.log(`server successfully running on ${PORT}`)
})