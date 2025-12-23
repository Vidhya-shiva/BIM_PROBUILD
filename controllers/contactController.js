// controllers/contactController.js
import Contact from '../models/contactModel.js';

// Get contact details
export const getContact = async (req, res) => {
  try {
    // We assume there will be only one contact document. If none exists, create one with defaults.
    let contact = await Contact.findOne();
    if (!contact) {
      contact = await Contact.create({});
    }
    res.status(200).json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update contact details
export const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findOne();
    if (!contact) {
      return res.status(404).json({ message: 'Contact information not found' });
    }

    const updatedContact = await Contact.findByIdAndUpdate(
      contact._id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};