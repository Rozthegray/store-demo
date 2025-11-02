// src/app/api/admin/payment-methods/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PaymentMethod from "@/models/PaymentMethod";
import { getToken } from "next-auth/jwt";
import { encrypt } from "@/lib/crypto";

const SECRET = process.env.NEXTAUTH_SECRET;

// GET all payment methods (public info only)
export async function GET(req: Request) {
  await connectToDatabase();
  const methods = await PaymentMethod.find();

  const sanitized = methods.map((m) => ({
    _id: m._id,
    name: m.name,
    displayName: m.displayName,
    enabled: m.enabled,
    publicKey: m.publicKey,
    config: m.config,
  }));

  return NextResponse.json(sanitized);
}

// CREATE or UPDATE payment method (admin only)
export async function POST(req: Request) {
  // ✅ Fix — pass headers manually for App Router
  const token = await getToken({
    req: { headers: Object.fromEntries(req.headers) } as any,
    secret: SECRET,
  });

  if (!token || token.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();

  const body = await req.json();
  const { name, displayName, enabled, secretKey, publicKey, config } = body;

  const encryptedSecret = secretKey ? encrypt(secretKey) : "";

  const existing = await PaymentMethod.findOne({ name });

  if (existing) {
    existing.displayName = displayName;
    existing.enabled = enabled;
    existing.encryptedSecret = encryptedSecret || existing.encryptedSecret;
    existing.publicKey = publicKey || existing.publicKey;
    existing.config = config || existing.config;
    await existing.save();

    return NextResponse.json({ success: true, method: existing });
  } else {
    const created = await PaymentMethod.create({
      name,
      displayName,
      enabled,
      encryptedSecret,
      publicKey,
      config,
    });
    return NextResponse.json(
      { success: true, method: created },
      { status: 201 }
    );
  }
}
