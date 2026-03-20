const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./config/db')


const userData = require('./routes/users')
const createContact = require('./routes/contactRoute')

const app = express()
app.use(cors())
const PORT = process.env.PORT

app.use(express.json())



app.use('/users', userData)
app.use('/contact', createContact)
app.use("/uploads", express.static("uploads"))

connectDB()

app.listen(PORT, ()=>{
    console.log(`server successfully running on ${PORT}`)
})