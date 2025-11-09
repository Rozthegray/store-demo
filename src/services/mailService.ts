import nodemailer from "nodemailer";
import { decrypt } from "@/lib/encryption";
import EmailSetting from "@/models/EmailSetting";
import { connectToDatabase } from "@/lib/mongodb";

/**
 * Sends an email using the configured provider from EmailSetting
 */
export async function sendMail(to: string, subject: string, text: string) {
  await connectToDatabase();

  const setting = await EmailSetting.findOne().sort({ createdAt: -1 });
  if (!setting) {
    console.warn("⚠️ No email provider configured.");
    return;
  }

  const apiKey = decrypt(setting.apiKeyEncrypted);
  let transporter: any;

  switch (setting.provider) {
    case "gmail":
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: setting.fromEmail,
          pass: apiKey,
        },
      });
      break;

    case "custom":
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 465,
        secure: true,
        auth: {
          user: setting.fromEmail,
          pass: apiKey,
        },
      });
      break;

    // 🔹 Future integrations
    case "sendgrid":
    case "mailgun":
    case "resend":
      console.warn(`⚙️ Provider ${setting.provider} integration not yet implemented.`);
      return;

    default:
      throw new Error(`❌ Unknown provider: ${setting.provider}`);
  }

  // ✅ Send email
  await transporter.sendMail({
    from: setting.fromEmail,
    to,
    subject,
    text,
  });

  console.log(`📩 Email sent via ${setting.provider} to ${to}`);
}
