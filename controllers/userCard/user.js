const userModel = require('../../models/userCard/userModel')

// add new user
const addUser = async (req, res) => {
  const { name, email, designation, city } = req.body

  try {
    const user = await userModel.findOne({ email })
    if (user) {
      return res.status(409).json({ message: "user already exists" })
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : ""

    const newUser = new userModel({
      name,
      email,
      designation,
      city,
      photo,
    })

    await newUser.save()

    return res.status(201).json({
      message: "user added successfully",
      data: newUser,
    })
  } catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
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
const updateUser = async (req, res) => {
  const { id } = req.params
  const { name, email, designation, city } = req.body

  try {
    const existingUser = await userModel.findById(id)
    if (!existingUser) {
      return res.status(404).json({ message: "user not found" })
    }

    const updatedData = {
      name,
      email,
      designation,
      city,
    }

    if (req.file) {
      updatedData.photo = `/uploads/${req.file.filename}`
    }

    const user = await userModel.findByIdAndUpdate(id, updatedData, {
      new: true,
    })

    return res.status(200).json({
      message: "user updated successfully",
      data: user,
    })
  } catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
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