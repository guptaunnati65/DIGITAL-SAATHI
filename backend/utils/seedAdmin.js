const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gpudigitalsaathi.edu').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    const adminName = process.env.ADMIN_NAME || 'Platform Administrator';

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        existing.isActive = true;
        await existing.save();
        console.log(`Updated existing user (${adminEmail}) to admin role.`);
      } else {
        console.log(`Admin account already exists: ${adminEmail}`);
      }
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        department: 'Administration',
        bio: 'GPU Digital Saathi Platform Administrator',
        isActive: true,
      });
      console.log(`Admin account created successfully.`);
      console.log(`Email: ${adminEmail}`);
      console.log(`Password: ${adminPassword}`);
      console.log('Please change this password immediately after first login.');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
