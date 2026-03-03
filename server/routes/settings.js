const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Settings = require('../models/Settings');

// Middleware to verify admin JWT
const adminAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Helper: get or create a settings doc by key
async function getSetting(key, defaultValue) {
  let doc = await Settings.findOne({ key });
  if (!doc) {
    doc = await Settings.create({ key, value: defaultValue });
  }
  return doc;
}

// @route   GET /api/settings/payment
// @desc    Get payment settings (codEnabled, onlineEnabled)
// @access  Public (clients need this to know which methods are available)
router.get('/payment', async (req, res) => {
  try {
    const cod = await getSetting('codEnabled', true);
    const online = await getSetting('onlineEnabled', true);
    res.json({
      codEnabled: cod.value,
      onlineEnabled: online.value,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/settings/payment
// @desc    Update payment settings (admin only)
// @access  Admin
router.put('/payment', adminAuth, async (req, res) => {
  try {
    const { codEnabled, onlineEnabled } = req.body;

    if (typeof codEnabled === 'boolean') {
      await Settings.findOneAndUpdate(
        { key: 'codEnabled' },
        { value: codEnabled, updatedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    if (typeof onlineEnabled === 'boolean') {
      await Settings.findOneAndUpdate(
        { key: 'onlineEnabled' },
        { value: onlineEnabled, updatedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    const cod = await getSetting('codEnabled', true);
    const online = await getSetting('onlineEnabled', true);

    res.json({
      message: 'Payment settings updated',
      codEnabled: cod.value,
      onlineEnabled: online.value,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
