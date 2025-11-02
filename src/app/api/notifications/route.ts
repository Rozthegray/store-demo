import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Notification from "@/models/Notification";

/** 🔹 GET: Fetch all notifications (admin or user-specific) */
export async function GET(req: Request) {
  await connectToDatabase();

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  try {
    const notifications = await Notification.find(
      userId ? { userId } : {}
    ).sort({ createdAt: -1 });

    return NextResponse.json(notifications, { status: 200 });
  } catch (error: any) {
    console.error("❌ Error fetching notifications:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/** 🔹 POST: Create a new notification */
export async function POST(req: Request) {
  await connectToDatabase();
  const body = await req.json();

  try {
    const notification = await Notification.create(body);
    return NextResponse.json(notification, { status: 201 });
  } catch (error: any) {
    console.error("❌ Error creating notification:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/** 🔹 PATCH: Mark a notification as read */
export async function PATCH(req: Request) {
  await connectToDatabase();
  const { id } = await req.json();

  try {
    const updated = await Notification.findByIdAndUpdate(
      id,
      { read: true },
      { new: true }
    );
    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    console.error("❌ Error marking notification as read:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
