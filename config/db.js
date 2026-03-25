const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config()

const connectDB = async ()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log('mongoDB connected')
        console.log("DB Name:", mongoose.connection.name);
    } catch (error) {
        console.log('mongoDB connection Failed : ', error.message)
    }
}

module.exports = connectDB
