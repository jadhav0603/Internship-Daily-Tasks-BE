const express = require('express')
const router = express.Router()
const upload = require("../../middleware/upload")


const {addUser, getUser, updateUser, deleteUser} = require('../../controllers/userCard/user')


router.post('/addUser',upload.single('photo'),addUser)
router.get('/getUser',getUser)
router.put('/updateUser/:id',upload.single('photo'),updateUser)
router.delete('/deleteUser/:id',deleteUser)



module.exports = router