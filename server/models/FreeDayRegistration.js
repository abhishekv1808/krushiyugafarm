const mongoose = require('mongoose');

const FreeDayRegistrationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['Male', 'Female', 'Other']
  },
  email: {
    type: String,
    required: true
  },
  mobile: {
    type: String,
    required: true
  },
  visitorType: {
    type: String,
    required: true,
    enum: ['Family', 'Friends']
  },
  members: {
    type: Number,
    required: true,
    min: 1
  },
  location: {
    type: String,
    required: true
  },
  farmLocation: {
    type: String,
    required: true,
    enum: ['Krushiyuga Farm Office', 'Krushiyuga Farm Totagere', 'Krushiyuga Farm Sira']
  },
  registrationDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FreeDayRegistration', FreeDayRegistrationSchema);
