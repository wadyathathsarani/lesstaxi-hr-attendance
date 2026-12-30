require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const SALT_ROUNDS = 12;

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@lesstaxi.com').toLowerCase().trim();
    const adminEmployeeId = (process.env.SEED_ADMIN_EMPLOYEE_ID || 'ADM001').toUpperCase().trim();
    const adminName = (process.env.SEED_ADMIN_NAME || 'System Administrator').trim();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

    const existingAdmin = await User.findOne({
      $or: [{ email: adminEmail }, { employeeId: adminEmployeeId }],
    });

    if (existingAdmin) {
      console.log(
        `Seed skipped: Admin account already exists (${existingAdmin.employeeId} / ${existingAdmin.email}).`
      );
      return;
    }

    const passwordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);

    const admin = await User.create({
      employeeId: adminEmployeeId,
      fullName: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
      phone: '+94 77 000 0000',
      department: 'Administration',
      designation: 'HR Administrator',
      isActive: true,
      mustChangePassword: false,
    });

    console.log('Initial Admin account created successfully:');
    console.log(`  Employee ID : ${admin.employeeId}`);
    console.log(`  Email       : ${admin.email}`);
    console.log(`  Role        : ${admin.role}`);
    console.log(`  Must Change : ${admin.mustChangePassword}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed.');
    }
  }
};

seedAdmin();
