import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";

// ✅ PUT: Toggle approve/unapprove
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const { id } = params;
    const { approved } = await req.json();

    const review = await Review.findById(id);
    if (!review)
      return NextResponse.json({ message: "Review not found" }, { status: 404 });

    // If `approved` explicitly passed, use it; otherwise toggle
    review.approved = typeof approved === "boolean" ? approved : !review.approved;
    await review.save();

    return NextResponse.json({
      message: review.approved ? "Review approved" : "Review unapproved",
      review,
    });
  } catch (err: any) {
    console.error("PUT /api/reviews/[id] error:", err);
    return NextResponse.json(
      { message: "Error updating review", error: err.message },
      { status: 500 }
    );
  }
}

// ✅ DELETE
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const { id } = params;

    const review = await Review.findByIdAndDelete(id);
    if (!review)
      return NextResponse.json({ message: "Review not found" }, { status: 404 });

    return NextResponse.json({ message: "Review deleted" });
  } catch (err: any) {
    console.error("DELETE /api/reviews/[id] error:", err);
    return NextResponse.json(
      { message: "Error deleting review", error: err.message },
      { status: 500 }
    );
  }
}
