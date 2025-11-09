import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { getToken } from "next-auth/jwt";
import { encrypt } from "@/lib/crypto";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** ✅ PATCH — update payment gateways config */
export async function PATCH(req: Request) {
  const token = await getToken({
    req: { headers: Object.fromEntries(req.headers) } as any,
    secret: SECRET,
  });

  if (!token || token.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const body = await req.json();
  const { displayMode, gateways } = body;

  const settings = await Settings.findOne();
  if (!settings) return NextResponse.json({ message: "Settings not found" }, { status: 404 });

  if (displayMode) settings.payment.displayMode = displayMode;

  if (Array.isArray(gateways)) {
    settings.payment.gateways = gateways.map((g: any) => ({
      ...g,
      encryptedSecret: g.secretKey ? encrypt(g.secretKey) : g.encryptedSecret,
    }));
  }

  await settings.save();

  return NextResponse.json({ message: "Payment settings updated", settings });
}
