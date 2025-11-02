import mongoose from "mongoose";
import User from "./src/models/User"; // adjust path if needed (case-sensitive)

// MongoDB connection URI
const MONGO_URI = "mongodb://127.0.0.1:27017/project";

// Connect to MongoDB
async function connectDB() {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGO_URI);
      console.log("✅ Connected to MongoDB");
    }
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}

// Create a sample admin user
async function createAdminUser() {
  await connectDB();

  try {
    const existingAdmin = await User.findOne({ email: "admin@example.com" });
    if (existingAdmin) {
      console.log("⚠️ Admin user already exists");
      return;
    }

    const bcrypt = await import("bcryptjs");
    const passwordHash = await bcrypt.hash("Computer77", 10);

    const admin = await User.create({
      name: "Admin",
      email: "admin@example.com",
      passwordHash,
      role: "admin",
    });

    console.log("✅ Admin user created successfully:", admin);
  } catch (err) {
    console.error("❌ Error creating admin:", err);
  } finally {
    mongoose.connection.close();
  }
}

createAdminUser();
