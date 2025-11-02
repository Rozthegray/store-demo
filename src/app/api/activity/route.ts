import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";

// GET → fetch all activity logs (latest first)
export async function GET() {
  try {
    await connectToDatabase();
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(10);
    return NextResponse.json(logs, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to fetch logs", error: error.message }, { status: 500 });
  }
}

// POST → create new activity log
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const log = await ActivityLog.create(body);
    return NextResponse.json(log, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to create log", error: error.message }, { status: 500 });
  }
}
