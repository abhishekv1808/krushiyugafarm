const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  title:          { type: String, required: true },
  message:        { type: String, required: true },
  image:          { type: String, default: '' },
  targetUrl:      { type: String, default: '' },
  targetAudience: { type: String, default: 'All Subscribers' },
  actions: [
    {
      title: String,
      url:   String,
    }
  ],
  sentCount:   { type: Number, default: 0 },
  failedCount: { type: Number, default: 0 },
  sentAt:      { type: Date, default: Date.now },
});

module.exports = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
