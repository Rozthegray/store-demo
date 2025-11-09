import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Role from "@/models/Role";
import { requireAdmin } from "@/lib/authUtils";

export async function GET() {
  await connectToDatabase();
  const roles = await Role.find();
  return NextResponse.json(roles);
}

export async function POST(req: NextRequest) {
  const token = await requireAdmin(req);
  if (token instanceof NextResponse) return token;

  await connectToDatabase();
  const body = await req.json();
  const role = await Role.create(body);
  return NextResponse.json(role);
}
