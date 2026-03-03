const express = require('express');
const router = express.Router();
const webpush = require('web-push');
const PushSubscription = require('../models/PushSubscription');
const Notification = require('../models/Notification');

// ─── Configure web-push with VAPID keys ───
webpush.setVapidDetails(
  'mailto:krusiyugafarm@gmail.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// ─── GET /api/notifications/vapid-public-key ───
// Client calls this to get the public key for subscribing
router.get('/vapid-public-key', (_req, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
});

// ─── POST /api/notifications/subscribe ───
// Client sends its PushSubscription object here
router.post('/subscribe', async (req, res) => {
  try {
    const { subscription, userId } = req.body;
    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({ message: 'Invalid subscription object' });
    }

    // Upsert: update if endpoint exists, insert if new
    await PushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userId: userId || null,
        userAgent: req.headers['user-agent'] || '',
      },
      { upsert: true, new: true }
    );

    res.status(201).json({ message: 'Subscribed successfully' });
  } catch (err) {
    console.error('Push subscribe error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/notifications/unsubscribe ───
router.post('/unsubscribe', async (req, res) => {
  try {
    const { endpoint } = req.body;
    if (!endpoint) return res.status(400).json({ message: 'Endpoint required' });

    await PushSubscription.findOneAndDelete({ endpoint });
    res.json({ message: 'Unsubscribed' });
  } catch (err) {
    console.error('Unsubscribe error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/notifications/subscribers/count ───
router.get('/subscribers/count', async (_req, res) => {
  try {
    const count = await PushSubscription.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/notifications/send ───
// Admin sends a push notification to all subscribers
router.post('/send', async (req, res) => {
  try {
    const { title, message, targetUrl, targetAudience, actions, image } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    // Build the notification payload
    const notifActions = [];
    if (actions && Array.isArray(actions)) {
      actions.forEach((a) => {
        if (a.title) {
          notifActions.push({ action: a.title.toLowerCase().replace(/\s+/g, '-'), title: a.title, url: a.url || '' });
        }
      });
    }

    const payload = JSON.stringify({
      title,
      body: message,
      url: targetUrl || '/',
      actions: notifActions,
      icon: '/logo.png',
      badge: '/logo.png',
      image: image || '',
    });

    // Get all subscriptions
    const subscriptions = await PushSubscription.find({});
    let sentCount = 0;
    let failedCount = 0;
    const staleEndpoints = [];

    // Send to each subscription
    const results = await Promise.allSettled(
      subscriptions.map((sub) =>
        webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          },
          payload
        ).then(() => {
          sentCount++;
        }).catch((err) => {
          failedCount++;
          // If subscription is expired or invalid (410 Gone, 404), mark for cleanup
          if (err.statusCode === 410 || err.statusCode === 404) {
            staleEndpoints.push(sub.endpoint);
          }
          console.error(`Push failed for ${sub.endpoint.slice(0, 50)}...`, err.statusCode || err.message);
        })
      )
    );

    // Clean up stale subscriptions
    if (staleEndpoints.length > 0) {
      await PushSubscription.deleteMany({ endpoint: { $in: staleEndpoints } });
    }

    // Save notification log
    const notifLog = new Notification({
      title,
      message,
      image: image || '',
      targetUrl: targetUrl || '',
      targetAudience: targetAudience || 'All Subscribers',
      actions: (actions || []).filter((a) => a.title),
      sentCount,
      failedCount,
    });
    await notifLog.save();

    res.json({
      message: 'Notifications sent',
      sentCount,
      failedCount,
      cleaned: staleEndpoints.length,
    });
  } catch (err) {
    console.error('Send notification error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/notifications/history ───
// Admin gets recent notification history
router.get('/history', async (_req, res) => {
  try {
    const notifications = await Notification.find({}).sort({ sentAt: -1 }).limit(20);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
