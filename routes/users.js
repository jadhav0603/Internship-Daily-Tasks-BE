const express = require('express')
const router = express.Router()


const {addUser, getUser, updateUser, deleteUser} = require('../controllers/user')


router.get('/addUser',addUser)
router.get('/getUser',getUser)
router.put('/updateUser/:id',updateUser)
router.delete('/deleteUser/:id',deleteUser)


module.exports = router