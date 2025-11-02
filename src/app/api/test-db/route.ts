import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET() {
  try {
    // Try connecting to MongoDB
    const { db } = await connectToDatabase();

    // You can test if the db object is valid (optional)
    await db.command({ ping: 1 });

    // Return a success response
    return NextResponse.json({ message: "✅ Connected to MongoDB!" });
  } catch (error: any) {
    console.error("MongoDB connection failed:", error);
    // Return a 500 error response
    return NextResponse.json(
      { message: "❌ Failed to connect to MongoDB", error: error.message },
      { status: 500 }
    );
  }
}
