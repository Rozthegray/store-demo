import mongoose, { Schema, models } from "mongoose";

const activityLogSchema = new Schema(
  {
    action: { type: String, required: true }, // e.g., "Added new product"
    entity: { type: String, required: true }, // e.g., "Product", "Post", "User"
    entityId: { type: String },               // e.g., ID of the modified document
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const ActivityLog = models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);
export default ActivityLog;
