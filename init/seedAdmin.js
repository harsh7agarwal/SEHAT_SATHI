/**
 * Seed a default admin user for the admin portal.
 * Run: node init/seedAdmin.js
 */
require("dotenv").config();

const mongoose = require("mongoose");
const { User } = require("@sehat-sathi/shared/models");

async function seedAdmin() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/SehatSathi";
  await mongoose.connect(uri);

  const email = process.env.ADMIN_EMAIL || "admin@sehatsathi.com";
  const password = process.env.ADMIN_PASSWORD || "admin123456";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name: "Platform Admin",
    email,
    password,
    role: "admin",
  });

  console.log(`Admin created: ${email} / ${password}`);
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
