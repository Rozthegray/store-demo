import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** Retrieve session token securely */
export async function getSessionToken(req: NextRequest) {
  return await getToken({ req, secret: SECRET });
}

/** Restrict route to admin only */
export async function requireAdmin(req: NextRequest) {
  const token = await getSessionToken(req);
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  return token;
}
