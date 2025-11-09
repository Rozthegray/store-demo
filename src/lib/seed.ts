// src/lib/seed.ts
import "dotenv/config";
import { connectToDatabase } from "./mongodb";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "@/models/User";
import Setting from "@/models/Setting";
import Role from "@/models/Role";

async function seed() {
  await connectToDatabase();

  console.log("🌱 Starting seed...");

  // 1️⃣ Create Supervisor Role
  const supervisorPermissions = [
    "add_product",
    "edit_product",
    "delete_product",
    "manage_orders",
    "view_analytics",
    "approve_reviews",
  ];

  const [supervisorRole] = await Promise.all([
    Role.findOneAndUpdate(
      { name: "supervisor" },
      { $set: { permissions: supervisorPermissions } },
      { new: true, upsert: true }
    ),
  ]);

  // 2️⃣ Create Admin
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await User.findOneAndUpdate(
    { email: "capt@example.com" },
    {
      $set: {
        name: "Admin",
        email: "capt@example.com",
        passwordHash: adminPassword,
        role: "admin",
      },
    },
    { new: true, upsert: true }
  );

  // 3️⃣ Create Supervisor User
  const supervisorPassword = await bcrypt.hash("super123", 10);
  const supervisor = await User.findOneAndUpdate(
    { email: "supervisor@example.com" },
    {
      $set: {
        name: "Supervisor",
        email: "supervisor@example.com",
        passwordHash: supervisorPassword,
        role: "supervisor",
        permissions: supervisorPermissions, // attach role perms directly
      },
    },
    { new: true, upsert: true }
  );

  // 4️⃣ Create Default Setting
  const setting = await Setting.findOneAndUpdate(
    {},
    {
      $setOnInsert: {
        theme: { accentColor: "#4F46E5", themeName: "default", homepageType: "A" },
        payment: {
          enabled: { paystack: true, flutterwave: false, stripe: false },
          displayMode: "manual",
          gateways: {
            paystack: {
              publicKey: process.env.PAYSTACK_PUBLIC_KEY,
              secretEncrypted: "",
              enabled: true,
            },
          },
        },
        site: { language: "en", currencySymbol: "$", maintenance: false },
        policies: { privacyPolicy: "", termsOfService: "" },
      },
    },
    { new: true, upsert: true }
  );

  console.log("✅ Seeded data:");
  console.log({ admin, supervisor, supervisorRole, setting });

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding error:", err);
  mongoose.disconnect();
  process.exit(1);
});
