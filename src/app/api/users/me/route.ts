// src/app/api/users/me/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

// ----------------------
// GET /api/users/me
// ----------------------
export async function GET() {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    if (!userId) {
      return NextResponse.json({ message: "Session missing user ID" }, { status: 400 });
    }

    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/users/me error:", err);
    return NextResponse.json({ message: "Server error", error: err.message }, { status: 500 });
  }
}

// ----------------------
// PUT /api/users/me
// ----------------------
export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    if (!userId) {
      return NextResponse.json({ message: "Session missing user ID" }, { status: 400 });
    }

    const data = await req.json();
    const allowedFields = ["mobile", "username", "profilePicture"];
    const update: Record<string, any> = {};

    for (const key of allowedFields) {
      if (data[key] !== undefined) update[key] = data[key];
    }

    const user = await User.findByIdAndUpdate(userId, update, { new: true }).select("-passwordHash");

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Profile updated successfully", user }, { status: 200 });
  } catch (err: any) {
    console.error("PUT /api/users/me error:", err);
    return NextResponse.json({ message: "Server error", error: err.message }, { status: 500 });
  }
}
