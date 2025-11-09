import mongoose, { Schema, model, models } from "mongoose";

const SettingsSchema = new Schema(
  {
    general: {
      siteName: { type: String, default: "My Store" },
      accentColor: { type: String, default: "#2563eb" },
      homepageType: { type: String, enum: ["A", "B"], default: "A" },
      maintenanceMode: { type: Boolean, default: false },
      language: { type: String, default: "en" },
      currencySymbol: { type: String, default: "₦" },
    },
    theme: {
      mode: { type: String, enum: ["light", "dark", "system"], default: "light" },
    },
    payment: {
      displayMode: { type: String, enum: ["manual", "auto"], default: "auto" },
      gateways: [
        {
          name: String,
          enabled: Boolean,
          publicKey: String,
          encryptedSecret: String,
        },
      ],
    },
    policies: {
      privacyPolicy: { type: String, default: "" },
      terms: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export default models.Settings || model("Settings", SettingsSchema);
