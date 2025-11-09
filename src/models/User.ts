// src/models/User.ts
import mongoose, { Schema, Document, models } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "supervisor" | "user";
  permissions?: string[];
  mobile?: string;
  username?: string;
  profilePicture?: string;
  addresses?: {
    street: string;
    city: string;
    state?: string;
    country?: string;
    zip?: string;
  }[];
  reviews?: mongoose.Schema.Types.ObjectId[];
  createdAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "supervisor", "user"], default: "user" },
    permissions: [{ type: String }],
    mobile: String,
    username: String,
    profilePicture: String,
    addresses: [
      {
        street: String,
        city: String,
        state: String,
        country: String,
        zip: String,
      },
    ],
    reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }],
  },
  { timestamps: true }
);

export default models.User || mongoose.model<IUser>("User", UserSchema);
