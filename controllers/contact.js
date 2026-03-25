const Contact = require("../schemas/contactModel");

// const createContact = async (req, res) => {
//   try {
//     const { name, email, subject, message } = req.body;

//     if (!name || !email || !subject || !message) {
//       return res.status(400).json({
//         message: "All fields are required.",
//       });
//     }

//     const newContact = await Contact.create({
//       name,
//       email,
//       subject,
//       message,
//     });

//     return res.status(201).json({
//       message: "Your message has been sent successfully.",
//       data: newContact,
//     });
//   } catch (error) {
//     console.error("Create Contact Error:", error.message);
//     return res.status(500).json({
//       message: "Server error while sending message.",
//     });
//   }
// };


// const Contact = require("../models/contactModel");

// Create contact
const createContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    const newContact = await Contact.create({
      name,
      email,
      subject,
      message,
    });

    return res.status(201).json({
      message: "Your message has been sent successfully.",
      data: newContact,
    });
  } catch (error) {
    console.error("Create Contact Error:", error.message);
    return res.status(500).json({
      message: "Server error while sending message.",
    });
  }
};

// Get all contact details
const getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Contact details fetched successfully.",
      data: contacts,
    });
  } catch (error) {
    console.error("Get All Contacts Error:", error.message);
    return res.status(500).json({
      message: "Server error while fetching contact details.",
    });
  }
};

// Get single contact by id
const getSingleContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({
        message: "Contact not found.",
      });
    }

    return res.status(200).json({
      message: "Contact details fetched successfully.",
      data: contact,
    });
  } catch (error) {
    console.error("Get Single Contact Error:", error.message);
    return res.status(500).json({
      message: "Server error while fetching contact details.",
    });
  }
};

module.exports = {
  createContact,
  getAllContacts,
  getSingleContact,
};

// module.exports = { createContact };