const userModel = require('../schemas/userModel')

// add new user
const addUser = async(req,res)=>{
    const {name, email, designation, city} = req.body
    try{
        const user = await userModel.findOne({email})
        if(user){
            return res.status(409).json({message:"user already exists"})
        }

        const newUser = new userModel({name,email,designation,city})
        await newUser.save()

        return res.status(201).json({message:"user added successfully", data:newUser})

    }catch(error){
        console.log(error.message)
        return res.status(500).json(error.message)
    }
}


// get all users
const getUser = async(req,res)=>{
    try{
        const users = await userModel.find()
        return res.status(200).json({message:"users fetched successfully", data:users})
    }catch(error){
        console.log(error.message)
        return res.status(500).json(error.message)
    }
}


// update user details
const updateUser = async(req,res)=>{
    const {id} = req.params
    const {name, email, designation, city} = req.body

    try{
        const user = await userModel.findByIdAndUpdate(id, {name, email, designation, city}, {new:true})
        if(!user){
            return res.status(404).json({message:"user not found"})
        }
        return res.status(200).json({message:"user updated successfully", data:user})
    }catch(error){
        console.log(error.message)
        return res.status(500).json(error.message)
    }
}


//delete user
const deleteUser = async(req,res)=>{
    const {id} = req.params

    try{
        const user = await userModel.findByIdAndDelete(id)
        if(!user){
            return res.status(404).json({message:"user not found"})
        }
        return res.status(200).json({message:"user deleted successfully", data:user})
    }catch(error){
        console.log(error.message)
        return res.status(500).json(error.message)
    }
}



module.exports = { addUser, getUser, updateUser, deleteUser }