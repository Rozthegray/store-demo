import mongoose, { Schema, model, models } from "mongoose";

const RoleSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    permissions: [
      {
        type: String,
        enum: [
          "ADD_PRODUCT",
          "EDIT_PRODUCT",
          "DELETE_PRODUCT",
          "MANAGE_ORDERS",
          "VIEW_USERS",
          "MANAGE_BLOG",
          "MANAGE_REVIEWS",
          "MANAGE_PAYMENTS",
          "MANAGE_SETTINGS",
        ],
      },
    ],
  },
  { timestamps: true }
);

export default models.Role || model("Role", RoleSchema);
