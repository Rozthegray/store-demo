import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

async function getUser(session: any) {
  const userId = session.user.id;
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");
  if (!user.addresses) user.addresses = [];
  return user;
}

export async function GET() {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await getUser(session);

    return NextResponse.json({ addresses: user.addresses }, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/users/addresses", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const address = await req.json();
    const user = await getUser(session);

    user.addresses.push(address);
    await user.save();

    return NextResponse.json({ addresses: user.addresses }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/users/addresses", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id, updates } = await req.json();
    const user = await getUser(session);

    const idx = user.addresses.findIndex((a: any) => String(a._id) === id);
    if (idx === -1) return NextResponse.json({ message: "Address not found" }, { status: 404 });

    // safely merge updates
    user.addresses[idx] = { ...user.addresses[idx].toObject?.() ?? user.addresses[idx], ...updates };
    await user.save();

    return NextResponse.json({ addresses: user.addresses }, { status: 200 });
  } catch (err: any) {
    console.error("PUT /api/users/addresses", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    const user = await getUser(session);

    user.addresses = user.addresses.filter((a: any) => String(a._id) !== id);
    await user.save();

    return NextResponse.json({ addresses: user.addresses }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /api/users/addresses", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
