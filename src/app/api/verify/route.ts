import { NextResponse } from "next/server";
import axios from "axios";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("reference");

  if (!reference) {
    return NextResponse.json({ message: "Missing reference" }, { status: 400 });
  }

  await connectToDatabase();

  try {
    const response = await axios.get(
      `${process.env.PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const { status, data } = response.data;
    if (status && data.status === "success") {
      await Order.findOneAndUpdate(
        { "meta.paystackReference": reference },
        { paymentStatus: "paid" }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Verify Error:", error.response?.data || error.message);
    return NextResponse.json(
      { message: "Verification failed", error: error.message },
      { status: 500 }
    );
  }
}
