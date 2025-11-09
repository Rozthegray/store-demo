import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** ✅ GET — return safe settings for public use */
export async function GET() {
  await connectToDatabase();

  const settings = await Settings.findOne();
  if (!settings) {
    return NextResponse.json({ message: "No settings found" }, { status: 404 });
  }

  // Sanitize sensitive data
  const safe = {
    general: settings.general,
    theme: settings.theme,
    payment: {
      displayMode: settings.payment.displayMode,
      gateways: settings.payment.gateways.map((g: any) => ({
        name: g.name,
        enabled: g.enabled,
        publicKey: g.publicKey,
      })),
    },
    policies: {
      privacyPolicy: settings.policies.privacyPolicy
        ? "Available"
        : "Not Set",
      terms: settings.policies.terms ? "Available" : "Not Set",
    },
  };

  return NextResponse.json(safe);
}

/** ✅ PUT — update general/theme settings (admin only) */
export async function PUT(req: Request) {
  const token = await getToken({
    req: { headers: Object.fromEntries(req.headers) } as any,
    secret: SECRET,
  });

  if (!token || token.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const body = await req.json();

  let settings = await Settings.findOne();
  if (!settings) {
    settings = new Settings();
  }

  if (body.general) settings.general = { ...settings.general, ...body.general };
  if (body.theme) settings.theme = { ...settings.theme, ...body.theme };

  await settings.save();

  return NextResponse.json({ message: "Settings updated", settings });
}
