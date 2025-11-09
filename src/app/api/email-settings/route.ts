import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import EmailSetting from "@/models/EmailSetting";
import { encrypt } from "@/lib/encryption";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET;

async function getAuthToken(request: Request) {
  const headers = Object.fromEntries(request.headers.entries());
  return await getToken({ req: { headers } as any, secret: SECRET });
}

// ✅ GET — fetch current email setting
export async function GET() {
  await connectToDatabase();
  const setting = await EmailSetting.findOne().sort({ createdAt: -1 });
  return NextResponse.json(setting, { status: 200 });
}

// ✅ POST — admin: save/update email settings
export async function POST(request: Request) {
  await connectToDatabase();
  const token = await getAuthToken(request);
  if (!token || token.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { provider, apiKey, fromEmail } = await request.json();
  if (!provider || !apiKey || !fromEmail) {
    return NextResponse.json({ message: "Missing fields" }, { status: 400 });
  }

  const encryptedKey = encrypt(apiKey);
  const setting = await EmailSetting.create({
    provider,
    apiKeyEncrypted: encryptedKey,
    fromEmail,
  });

  return NextResponse.json(setting, { status: 201 });
}
