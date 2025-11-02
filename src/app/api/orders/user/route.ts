import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

const SECRET = process.env.NEXTAUTH_SECRET;

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const token = await getToken({ req: request as any, secret: SECRET });

    if (!token) {
      console.warn("⚠️ No valid token found in request cookies.");
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const filter = token.sub
      ? { userId: token.sub }
      : { userEmail: token.email };

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json(orders, { status: 200 });
  } catch (err: any) {
    console.error("GET /orders/user error:", err);
    return NextResponse.json(
      { message: "Error fetching user orders", error: err.message },
      { status: 500 }
    );
  }
}
