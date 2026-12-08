
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import configureDNS from "../config/dns.js";
import User from "../models/User.js";

// Load environment variables
dotenv.config();

// Configure DNS before connecting to MongoDB
configureDNS();

const seedUsers = async () => {
  try {
    await connectDB();

    const demoUsers = [
      {
        name: "Demo Owner",
        email: "owner@demo.com",
        password: "Demo@123",
        role: "owner"
      },
      {
        name: "Demo Staff",
        email: "staff@demo.com",
        password: "Demo@123",
        role: "staff"
      }
    ];

    for (const userData of demoUsers) {
      const existingUser = await User.findOne({
        email: userData.email
      });

      if (existingUser) {
        console.log(`User already exists: ${userData.email}`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(
        userData.password,
        12
      );

      await User.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role
      });

      console.log(`Created demo account: ${userData.email}`);
    }

    console.log("Demo users seeding completed.");

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error("Seeding Error:", error.message);

    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

seedUsers();
