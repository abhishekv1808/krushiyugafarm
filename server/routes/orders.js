const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Order = require('../models/Order');
const User = require('../models/User');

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

// @route   GET /api/orders/dashboard-stats
// @desc    Get dashboard statistics
// @access  Admin
router.get('/dashboard-stats', async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const revenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    const pendingOrders = await Order.countDocuments({ status: 'Pending' });
    const deliveredOrders = await Order.countDocuments({ status: 'Delivered' });

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('status totalAmount items createdAt customerName customerPhone supabaseUid');

    const statusDistribution = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      totalOrders,
      revenue,
      pendingOrders,
      deliveredOrders,
      recentOrders,
      statusDistribution
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/orders
// @desc    Create a new order
// @access  Public
router.post('/', async (req, res) => {
  const {
    customerName,
    customerPhone,
    customerAltPhone,
    userId,
    items,
    totalAmount,
    shippingAddress,
    paymentMethod,
    paymentScreenshot,
  } = req.body;

  if (!customerName || !customerPhone || !items || !totalAmount) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const order = new Order({
      user: userId || undefined,
      customerName,
      customerPhone,
      customerAltPhone,
      userId: userId || undefined,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || 'cod',
      paymentScreenshot: paymentScreenshot || undefined,
      status: 'Pending',
    });

    const savedOrder = await order.save();
    res.status(201).json(savedOrder);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/orders
// @desc    Get all orders (admin)
// @access  Admin
router.get('/', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/orders/user/:uid
// @desc    Get orders for a specific user by MongoDB user ID
// @access  Public (user fetches their own orders)
router.get('/user/:uid', async (req, res) => {
  try {
    const uid = req.params.uid;

    // First, look up the user to get their phone number for matching
    const user = await User.findById(uid).lean();
    const phoneVariants = [];
    if (user && user.phoneNumber) {
      const raw = user.phoneNumber.replace(/[\s\-\(\)]/g, '');
      phoneVariants.push(raw);
      // Also match with/without +91 prefix
      if (raw.startsWith('+91')) phoneVariants.push(raw.slice(3));
      else if (raw.startsWith('91') && raw.length > 10) phoneVariants.push(raw.slice(2));
      else phoneVariants.push('+91' + raw);
    }

    // Build query: match by userId, user ObjectId, supabaseUid, or customerPhone
    const orConditions = [
      { userId: uid },
      { user: uid },
      { supabaseUid: uid },
    ];
    if (phoneVariants.length > 0) {
      orConditions.push({ customerPhone: { $in: phoneVariants } });
    }

    const orders = await Order.find({ $or: orConditions }).sort({ createdAt: -1 });

    // Backfill: update any matched orders that are missing userId
    const unlinkedOrders = orders.filter(o => !o.userId);
    if (unlinkedOrders.length > 0) {
      await Order.updateMany(
        { _id: { $in: unlinkedOrders.map(o => o._id) } },
        { $set: { userId: uid, user: uid } }
      );
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Admin
router.put('/:id/status', adminAuth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get a single order by ID (admin)
// @access  Admin
router.get('/:id', adminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
