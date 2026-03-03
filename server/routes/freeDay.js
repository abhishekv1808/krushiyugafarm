const express = require('express');
const router = express.Router();
const FreeDayRegistration = require('../models/FreeDayRegistration');

// Get available slots (Mock logic: 25 max, subtract count of registrations for this Sunday)
router.get('/slots', async (req, res) => {
  try {
    // For simplicity, just counting total registrations for now. 
    // In a real app, we'd filter by date (next Sunday).
    const count = await FreeDayRegistration.countDocuments();
    const maxSlots = 25;
    const available = Math.max(0, maxSlots - count);
    res.json({ available });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register for Free Day
router.post('/register', async (req, res) => {
  const { name, gender, email, mobile, visitorType, members, location, farmLocation } = req.body;

  try {
    const newRegistration = new FreeDayRegistration({
      name,
      gender,
      email,
      mobile,
      visitorType,
      members,
      location,
      farmLocation
    });

    const savedRegistration = await newRegistration.save();
    res.status(201).json(savedRegistration);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
