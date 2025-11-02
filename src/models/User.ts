import mongoose, { Schema, Document, models } from "mongoose";

// 1️⃣ Define what a single User document looks like in TypeScript
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  createdAt: Date;
}

// 2️⃣ Create the schema: this defines the shape of your MongoDB collection
const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true, // 👈 important for authentication
    },
    role: {
      type: String,
      default: "user",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "users",
  }
);

// 3️⃣ Prevent model recompilation during hot reloads
const User = models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
