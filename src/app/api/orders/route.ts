import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Notification from "@/models/Notification";
import { sendMail } from "@/services/mailService";

const SECRET = process.env.NEXTAUTH_SECRET;

async function getAuthToken(request: Request) {
  const headers = Object.fromEntries(request.headers.entries());
  return await getToken({ req: { headers } as any, secret: SECRET });
}

// ✅ GET — Admin only
export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const token = await getAuthToken(request);
    if (!token || token.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const filter: any = status ? { paymentStatus: status } : {};

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200);
    return NextResponse.json(orders, { status: 200 });
  } catch (err: any) {
    console.error("GET /orders error:", err);
    return NextResponse.json({ message: "Error fetching orders", error: err.message }, { status: 500 });
  }
}

// ✅ POST — Create order + decrement stock
export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const order = await Order.create(body);

    for (const item of body.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) throw new Error(`Insufficient stock for ${item.name}`);

      if (updated.stock <= updated.lowStockThreshold) {
        await Notification.create({
          title: "Low Stock Alert",
          message: `Product "${updated.name}" stock is low (${updated.stock} left).`,
          type: "stock",
        });
        await sendMail(
          "admin@example.com",
          `Low Stock: ${updated.name}`,
          `Product "${updated.name}" is running low (${updated.stock} left).`
        );
      }
    }

    // 🔔 Notify admin about new order
    await Notification.create({
      userId: order.userId,
      title: "New Order Created",
      message: `Order #${order._id} has been placed successfully.`,
      type: "order",
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err: any) {
    console.error("POST /orders error:", err);
    return NextResponse.json({ message: "Error creating order", error: err.message }, { status: 500 });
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
    if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });

    const data = await request.json();
    const updated = await Order.findByIdAndUpdate(id, data, { new: true });

    return NextResponse.json(updated, { status: 200 });
  } catch (err: any) {
    console.error("PUT /orders error:", err);
    return NextResponse.json({ message: "Error updating order", error: err.message }, { status: 500 });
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
    if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });

    await Order.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /orders error:", err);
    return NextResponse.json({ message: "Error deleting order", error: err.message }, { status: 500 });
  }
}
