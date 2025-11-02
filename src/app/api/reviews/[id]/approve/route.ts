import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET!;

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    await connectToDatabase();
    const token = await getToken({ req: request as any, secret: SECRET });

    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const updated = await Review.findByIdAndUpdate(params.id, { approved: true }, { new: true });
    if (!updated) return NextResponse.json({ message: "Review not found" }, { status: 404 });

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    console.error("❌ Error approving review:", error);
    return NextResponse.json({ message: "Error approving review", error: error.message }, { status: 500 });
  }
}
