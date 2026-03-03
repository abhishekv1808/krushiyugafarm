const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get User Profile by MongoDB _id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create or Update User Profile
router.post('/', async (req, res) => {
  const { name, email, phoneNumber, userId, addresses } = req.body;

  try {
    let user = null;

    // Find by userId (_id) if provided, else by email
    if (userId) {
      user = await User.findById(userId);
    }
    if (!user && email) {
      user = await User.findOne({ email });
    }

    if (user) {
      // Update existing user
      if (name) user.name = name;
      if (email) user.email = email;
      if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
      if (addresses !== undefined) user.addresses = addresses;

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      // Create new user
      const newUser = new User({
        name: name || '',
        email,
        phoneNumber: phoneNumber || '',
        addresses: addresses || [],
      });
      const savedUser = await newUser.save();
      res.status(201).json(savedUser);
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
