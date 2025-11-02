import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

const SECRET = process.env.PAYSTACK_SECRET_KEY!;

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";

    // ✅ Verify Paystack signature
    const hash = crypto.createHmac("sha512", SECRET).update(rawBody).digest("hex");
    if (hash !== signature)
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });

    const event = JSON.parse(rawBody);

    if (event.event === "charge.success") {
      await connectToDatabase();
      const ref = event.data.reference;
      const orderId = ref.replace("order_", "");

      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "paid",
        meta: event.data,
      });

      console.log("✅ Payment confirmed for order:", orderId);
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ ignored: true });
  } catch (err: any) {
    console.error("⚠️ Webhook error:", err);
    return NextResponse.json({ message: "Webhook failed" }, { status: 500 });
  }
}
