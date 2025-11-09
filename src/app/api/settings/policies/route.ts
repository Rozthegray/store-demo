import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** ✅ PUT — update privacy/terms content (admin-only) */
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
  const { privacyPolicy, terms } = body;

  let settings = await Settings.findOne();
  if (!settings) settings = new Settings();

  if (privacyPolicy !== undefined)
    settings.policies.privacyPolicy = privacyPolicy;
  if (terms !== undefined) settings.policies.terms = terms;

  await settings.save();

  return NextResponse.json({ message: "Policies updated", settings });
}
