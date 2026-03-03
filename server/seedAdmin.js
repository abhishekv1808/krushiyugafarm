/**
 * One-time admin seed script.
 * Usage: node seedAdmin.js
 * Deletes this file after use if you want (optional).
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const EMAIL    = 'admin@krushiyuga.com';
const PASSWORD = 'Admin@2025';

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existing = await Admin.findOne({ email: EMAIL });
    if (existing) {
      console.log(`Admin already exists: ${EMAIL}`);
      process.exit(0);
    }

    const hashed = await bcrypt.hash(PASSWORD, 10);
    await Admin.create({ email: EMAIL, password: hashed, role: 'admin' });

    console.log('\n✅ Admin created successfully!');
    console.log('   Email   :', EMAIL);
    console.log('   Password:', PASSWORD);
    console.log('\nYou can now log in to the admin dashboard.');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
