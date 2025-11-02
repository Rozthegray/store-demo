import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";

const SECRET = process.env.NEXTAUTH_SECRET;

/**
 * ✅ PUT — Admin only: Update stock & optional threshold
 * Endpoint: /api/products/[id]/stock
 * Body: { stock: number, lowStockThreshold?: number }
 */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();

    // ✅ Authenticate admin
    const token = await getToken({ req: request as any, secret: SECRET });
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // ✅ Parse and validate request body
    const body = await request.json();
    const { stock, lowStockThreshold } = body;

    if (typeof stock !== "number" || stock < 0) {
      return NextResponse.json(
        { message: "Invalid stock value" },
        { status: 400 }
      );
    }

    // ✅ Update product stock (and optional threshold)
    const updateData: any = { stock };
    if (typeof lowStockThreshold === "number") {
      updateData.lowStockThreshold = lowStockThreshold;
    }

    const updated = await Product.findByIdAndUpdate(params.id, updateData, {
      new: true,
    });

    if (!updated) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    console.log(
      `✅ Stock updated for ${updated.name}: ${updated.stock} units remaining.`
    );

    return NextResponse.json(
      { success: true, product: updated },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("PUT /api/products/[id]/stock error:", err);
    return NextResponse.json(
      { message: "Error updating stock", error: err.message },
      { status: 500 }
    );
  }
}
