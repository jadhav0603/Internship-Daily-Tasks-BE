const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')


const app = express()
app.use(cors())
const PORT = process.env.PORT

app.use(express.json())



connectDB()

app.listen(PORT, ()=>{
    console.log(`server successfully running on ${PORT}`)
})