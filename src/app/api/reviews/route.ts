import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";

// ✅ GET: Fetch reviews
export async function GET(req: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const approvedParam = searchParams.get("approved");

    let filter: any = {};

    // Parse approval filter
    if (approvedParam === "true") filter.approved = true;
    else if (approvedParam === "false") filter.approved = false;

    // Product filter
    if (productId) {
      filter.productId = mongoose.Types.ObjectId.isValid(productId)
        ? new mongoose.Types.ObjectId(productId)
        : productId;
    }

    const reviews = await Review.find(filter).sort({ createdAt: -1 });

    // Always return an array
    return NextResponse.json({ reviews: Array.isArray(reviews) ? reviews : [] });
  } catch (err: any) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json(
      { message: "Error fetching reviews", error: err.message, reviews: [] },
      { status: 500 }
    );
  }
}

// ✅ POST: Create new review
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { productId, rating, title, comment, userName } = await req.json();

    if (!productId || !rating || !comment) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const review = await Review.create({
      productId,
      rating,
      title,
      comment,
      userName: userName || "Anonymous",
      approved: false,
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json(
      { message: "Error creating review", error: err.message },
      { status: 500 }
    );
  }
}
