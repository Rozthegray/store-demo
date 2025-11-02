import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import Wishlist from "@/models/Wishlist";
import Product from "@/models/Product";
import mongoose from "mongoose";

const SECRET = process.env.NEXTAUTH_SECRET!;

/** 🔐 Helper to safely extract NextAuth token */
async function getAuthToken(request: Request) {
  const headers = Object.fromEntries(request.headers.entries());
  return await getToken({ req: { headers } as any, secret: SECRET });
}

/** 
 * 🧾 GET /api/wishlist
 * Returns the logged-in user’s wishlist (populated with product details)
 */
export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const wishlist = await Wishlist.findOne({ userId: token.sub }).populate({
      path: "items.productId",
      model: Product,
    });

    return NextResponse.json({ items: wishlist?.items || [] }, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/wishlist error:", err);
    return NextResponse.json(
      { message: "Error fetching wishlist", error: err.message },
      { status: 500 }
    );
  }
}

/** 
 * ➕ POST /api/wishlist
 * Adds product to wishlist (no duplicates)
 * Body: { productId }
 */
export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { productId } = await request.json();
    if (!productId)
      return NextResponse.json({ message: "Product ID required" }, { status: 400 });

    if (!mongoose.Types.ObjectId.isValid(productId))
      return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });

    const product = await Product.findById(productId);
    if (!product)
      return NextResponse.json({ message: "Product not found" }, { status: 404 });

    let wishlist = await Wishlist.findOne({ userId: token.sub });
    if (!wishlist)
      wishlist = await Wishlist.create({ userId: token.sub, items: [] });

    const exists = wishlist.items.some(
      (i: any) => i.productId.toString() === productId.toString()
    );

    if (!exists) {
      wishlist.items.push({ productId });
      await wishlist.save();
    }

    const populated = await Wishlist.findOne({ userId: token.sub }).populate({
      path: "items.productId",
      model: Product,
    });

    return NextResponse.json(
      {
        message: exists ? "Already in wishlist" : "Added to wishlist",
        items: populated?.items || [],
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("POST /api/wishlist error:", err);
    return NextResponse.json(
      { message: "Error adding to wishlist", error: err.message },
      { status: 500 }
    );
  }
}

/** 
 * ❌ DELETE /api/wishlist?productId=<id>
 * Removes product from wishlist
 */
export async function DELETE(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    if (!productId)
      return NextResponse.json({ message: "Product ID required" }, { status: 400 });

    const wishlist = await Wishlist.findOne({ userId: token.sub });
    if (!wishlist)
      return NextResponse.json({ message: "Wishlist not found" }, { status: 404 });

    wishlist.items = wishlist.items.filter(
      (i: any) => i.productId.toString() !== productId.toString()
    );
    await wishlist.save();

    return NextResponse.json({ message: "Removed from wishlist" }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /api/wishlist error:", err);
    return NextResponse.json(
      { message: "Error removing from wishlist", error: err.message },
      { status: 500 }
    );
  }
}
