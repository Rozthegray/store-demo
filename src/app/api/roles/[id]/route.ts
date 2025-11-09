import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Role from "@/models/Role";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** ✅ PUT — Update role (admin-only) */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const token = await getToken({
    req: { headers: Object.fromEntries(req.headers) } as any,
    secret: SECRET,
  });

  if (!token || token.role !== "admin")
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectToDatabase();
  const body = await req.json();

  const updated = await Role.findByIdAndUpdate(params.id, body, { new: true });
  if (!updated)
    return NextResponse.json({ message: "Role not found" }, { status: 404 });

  return NextResponse.json({ message: "Role updated", role: updated });
}
