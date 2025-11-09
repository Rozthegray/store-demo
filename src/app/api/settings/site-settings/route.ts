import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import settings from "@/models/settings";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

// 🟢 GET: Fetch current site settings
export async function GET() {
  try {
    await connectToDatabase();
    const site = await settings.findOne({ key: "site" });

    if (!site) {
      // Return defaults if not set yet
      return NextResponse.json({
        language: "en",
        currency: "₦",
        maintenanceMode: false,
      });
    }

    return NextResponse.json(site.value);
  } catch (error) {
    console.error("Error fetching site settings:", error);
    return NextResponse.json({ error: "Failed to load site settings" }, { status: 500 });
  }
}

// 🟠 POST: Update site settings (admin only)
export async function POST(req: Request) {
  try {
    const token = await getToken({
      req: { headers: Object.fromEntries(req.headers) } as any,
      secret: SECRET,
    });

    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();

    const { language, currency, maintenanceMode } = body;

    const updated = await settings.findOneAndUpdate(
      { key: "site" },
      { value: { language, currency, maintenanceMode } },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, site: updated.value });
  } catch (error) {
    console.error("Error updating site settings:", error);
    return NextResponse.json({ error: "Failed to update site settings" }, { status: 500 });
  }
}
