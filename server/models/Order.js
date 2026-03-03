const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Link to registered user (optional - for logged-in users)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  // Customer info stored inline (always present)
  customerName: {
    type: String,
    required: true,
  },
  customerPhone: {
    type: String,
    required: true,
  },
  customerAltPhone: {
    type: String,
  },
  // Supabase UID for linking to user (for "my orders" lookup)
  supabaseUid: {
    type: String,
  },
  // MongoDB user ID for lookup
  userId: {
    type: String,
  },
  // Order items stored inline
  items: [{
    productId: String,
    productName: String,
    price: Number,
    quantity: Number,
  }],
  totalAmount: {
    type: Number,
    required: true,
  },
  shippingAddress: {
    address: String,
    location: {
      lat: Number,
      lng: Number,
    },
    mapsUrl: String,
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'online'],
    default: 'cod',
  },
  paymentScreenshot: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Order', orderSchema);
