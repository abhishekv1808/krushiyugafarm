const mongoose = require('mongoose');

const SubscriberSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Subscriber || mongoose.model('Subscriber', SubscriberSchema);
