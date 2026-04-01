const express = require('express')
const router = express.Router()

const {createContact, getAllContacts, getSingleContact} = require('../../controllers/contactForm/contact') 

router.post('/addContact', createContact)
router.get("/getContact", getAllContacts);
router.get("/searchContact/:id", getSingleContact);

module.exports = router