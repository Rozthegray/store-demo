import mongoose, { Schema, model, models } from "mongoose";

const EmailSettingSchema = new Schema(
  {
    provider: {
      type: String,
      enum: ["gmail", "sendgrid", "mailgun", "resend", "custom"],
      required: true,
    },
    apiKeyEncrypted: { type: String, required: true },
    fromEmail: { type: String, required: true },
  },
  { timestamps: true }
);

const EmailSetting =
  models.EmailSetting || model("EmailSetting", EmailSettingSchema);

export default EmailSetting;
