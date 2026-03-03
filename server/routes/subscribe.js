const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');

// Create a new subscriber
router.post('/', async (req, res) => {
  const { name, email } = req.body || {};
  if (!email) return res.status(400).json({ message: 'Email is required' });

  try {
    // avoid duplicates
    const exists = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(200).json({ message: 'Already subscribed' });

    const sub = new Subscriber({ name: name || '', email });
    const saved = await sub.save();
    res.status(201).json({ message: 'Subscribed', id: saved._id });
  } catch (err) {
    console.error('Subscribe error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
