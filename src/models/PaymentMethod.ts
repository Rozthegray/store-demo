// src/models/PaymentMethod.ts
import mongoose, { Schema, models } from "mongoose";

const PaymentMethodSchema = new Schema(
  {
    name: { type: String, required: true }, // 'stripe', 'paystack', 'manual'
    displayName: { type: String },
    enabled: { type: Boolean, default: false },
    // encryptedSecret should be stored encrypted; decrypt only server-side
    encryptedSecret: { type: String, default: "" },
    publicKey: { type: String, default: "" }, // safe to send to client (publishable key)
    config: { type: Schema.Types.Mixed }, // any other config
  },
  { timestamps: true }
);

const PaymentMethod =
  models.PaymentMethod || mongoose.model("PaymentMethod", PaymentMethodSchema);
export default PaymentMethod;
