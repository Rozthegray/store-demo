import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Role from "@/models/Role";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** ✅ POST — Assign role or permissions to user (admin-only) */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const token = await getToken({
    req: { headers: Object.fromEntries(req.headers) } as any,
    secret: SECRET,
  });

  if (!token || token.role !== "admin")
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectToDatabase();

  const { roleId, permissions } = await req.json();
  const user = await User.findById(params.id);
  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

  if (roleId) {
    const role = await Role.findById(roleId);
    if (!role) return NextResponse.json({ message: "Role not found" }, { status: 404 });
    user.assignedRole = role._id;
    user.permissions = role.permissions;
    user.role = "supervisor";
  }

  if (permissions && Array.isArray(permissions)) {
    user.permissions = permissions;
  }

  await user.save();

  return NextResponse.json({ message: "User permissions updated", user });
}
