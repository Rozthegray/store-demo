import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { getToken } from "next-auth/jwt";
import Notification from "@/models/Notification";
import { sendMail } from "@/services/mailService";

const SECRET = process.env.NEXTAUTH_SECRET;

async function getAuthToken(request: Request) {
  const headers = Object.fromEntries(request.headers.entries());
  return await getToken({ req: { headers } as any, secret: SECRET });
}

// ✅ GET — Public
export async function GET() {
  try {
    await connectToDatabase();
    const products = await Product.find().sort({ createdAt: -1 });
    return NextResponse.json(products, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ message: "Error fetching products", error: err.message }, { status: 500 });
  }
}

// ✅ POST — Admin only
export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, price, category, image, sku, stock, lowStockThreshold, isBackorderable } = body;

    if (!name || !price || !category) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const product = await Product.create({
      name,
      price,
      category,
      image: image || "",
      sku: sku || `SKU-${Date.now()}`,
      stock: stock ?? 0,
      lowStockThreshold: lowStockThreshold ?? 5,
      isBackorderable: isBackorderable ?? false,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ message: "Error creating product", error: err.message }, { status: 500 });
  }
}

// ✅ PUT — Admin only
export async function PUT(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing product ID" }, { status: 400 });

    const data = await request.json();
    const updated = await Product.findByIdAndUpdate(id, data, { new: true });
    if (!updated) return NextResponse.json({ message: "Product not found" }, { status: 404 });

    // ⚠️ Notify if stock drops below threshold
    if (updated.stock <= updated.lowStockThreshold) {
      await Notification.create({
        title: "Low Stock Alert",
        message: `Product "${updated.name}" has low stock (${updated.stock} left).`,
        type: "stock",
      });

      // Optional email alert
      await sendMail(
        "admin@example.com",
        `Low Stock: ${updated.name}`,
        `Product "${updated.name}" is running low (${updated.stock} left).`
      );
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (err: any) {
    console.error("PUT /api/products error:", err);
    return NextResponse.json({ message: "Error updating product", error: err.message }, { status: 500 });
  }
}

// ✅ DELETE — Admin only
export async function DELETE(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing product ID" }, { status: 400 });

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ message: "Product not found" }, { status: 404 });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /api/products error:", err);
    return NextResponse.json({ message: "Error deleting product", error: err.message }, { status: 500 });
  }
}
