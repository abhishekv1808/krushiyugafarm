const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  originalPrice: {
    type: Number,
  },
  weight: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    enum: ['Chicken', 'Eggs', 'Manure', 'Vegetables'],
    required: true,
  },
  imageUrl: {
    type: String,
    default: '',
  },
  stock: {
    type: Number,
    default: 0,
  },
  inStock: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Product', productSchema);
