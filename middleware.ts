// src/middleware.ts
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Admin always bypass
  const isAdmin = token?.role === "admin";

  // Connect DB only if necessary
  await connectToDatabase();
  const siteSettings = await Settings.findOne({ key: "site" });
  const maintenanceMode = siteSettings?.value?.maintenanceMode ?? false;

  // Redirect regular users to maintenance page
  if (maintenanceMode && !isAdmin && !req.cookies.get("admin-preview")) {
    return NextResponse.redirect(new URL("/maintenance", req.url));
  }

  // Admin route protection
  if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
    return NextResponse.redirect(new URL("/auth/signin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/((?!_next|favicon.ico).*)"], // check all pages except _next
};
