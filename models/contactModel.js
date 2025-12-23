// models/contactModel.js
import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    default: '+65 91921074'
  },
  email: {
    type: String,
    required: true,
    default: 'hr@bimprobuild.com'
  },
  alternateEmail: {
    type: String,
    default: 'bimprobuild@gmail.com'
  },
  address: {
    type: String,
    required: true,
    default: 'BIM Probuild, CCK Avenue 4,<br />Choa Chu Kang - 680432'
  },
  socialMedia: {
    facebook: String,
    twitter: String,
    instagram: String,
    pinterest: String
  }
}, {
  timestamps: true
});

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;