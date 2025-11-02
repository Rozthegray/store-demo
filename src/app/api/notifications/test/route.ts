import { NextResponse } from "next/server";
import { sendMail } from "@/services/mailService";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

export async function POST(req: Request) {
  try {
    const token = await getToken({
      req: { headers: Object.fromEntries(req.headers) } as any,
      secret: SECRET,
    });

    // ✅ Only admin can send test email
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { to } = await req.json();
    if (!to)
      return NextResponse.json({ message: "Missing recipient" }, { status: 400 });

    await sendMail(to, "✅ Test Email", "Your email settings are working correctly.");

    return NextResponse.json({ message: "Test email sent successfully" }, { status: 200 });
  } catch (err) {
    console.error("❌ Email test failed:", err);
    return NextResponse.json({ message: "Failed to send test email" }, { status: 500 });
  }
}
