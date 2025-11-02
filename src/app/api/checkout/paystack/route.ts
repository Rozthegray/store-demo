import { NextResponse } from "next/server";
import axios from "axios";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET;

export async function POST(req: Request) {
  try {
    await connectToDatabase();

    // ✅ Authenticate user
    const token = await getToken({ req: req as any, secret: SECRET });
    const userId = token?.sub || null;
    const userEmail = token?.email || null;

    const body = await req.json();
    const { items, email, callbackUrl } = body;

    if (!email && !userEmail)
      return NextResponse.json({ message: "Missing user email" }, { status: 400 });

    if (!items?.length)
      return NextResponse.json({ message: "Missing items" }, { status: 400 });

    // ✅ Validate product data
    const products = await Product.find({
      _id: { $in: items.map((it: any) => it.productId) },
    });

    const amount = products.reduce((sum, p) => {
      const item = items.find((i: any) => i.productId === p._id.toString());
      return sum + (p.price || 0) * item.quantity;
    }, 0);

    // ✅ Create pending order
    const order = await Order.create({
      userId,
      userEmail: email || userEmail,
      items: items.map((i: any) => ({
        productId: i.productId,
        quantity: i.quantity,
        name: products.find((p) => p._id.toString() === i.productId)?.name,
        price: products.find((p) => p._id.toString() === i.productId)?.price,
      })),
      amount,
      currency: "NGN",
      paymentMethod: "paystack",
      paymentStatus: "pending",
      orderStatus: "processing",
    });

    // ✅ Initialize Paystack
    const paystackRes = await axios.post(
      `${process.env.PAYSTACK_BASE_URL}/transaction/initialize`,
      {
        email: email || userEmail,
        amount: amount * 100,
        reference: `order_${order._id}`,
        callback_url: callbackUrl,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const { data } = paystackRes.data;

    order.meta = { paystackReference: data.reference };
    await order.save();

    // ✅ OPTIONAL: decrement stock immediately (or move to webhook)
    for (const item of items) {
      await Product.findOneAndUpdate(
        { _id: item.productId },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
    }

    return NextResponse.json(
      { authorizationUrl: data.authorization_url, orderId: order._id },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Paystack init error:", err.response?.data || err.message);
    return NextResponse.json(
      { message: "Payment initialization failed", error: err.message },
      { status: 500 }
    );
  }
}
