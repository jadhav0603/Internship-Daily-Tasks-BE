const express = require('express')
require('dotenv').config()
const connectDB = require('./config/db')


const userData = require('./routes/users')


const app = express()
const PORT = process.env.PORT

app.use(express.json())

app.use('/user', userData)

connectDB()

app.listen(PORT, ()=>{
    console.log(`server successfully running on ${PORT}`)
})