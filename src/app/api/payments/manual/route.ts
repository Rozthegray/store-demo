// src/app/api/payments/manual/route.ts
import { NextResponse } from "next/server";
import formidable from "formidable";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import ActivityLog from "@/models/ActivityLog";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET;

export const runtime = "nodejs"; // use Node APIs (needed for formidable)
export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: Request) {
  // Authenticate user
  const token = await getToken({ req: req as any, secret: SECRET });
  if (!token)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectToDatabase();

  // Create formidable instance
  const form = formidable({
    multiples: false,
    uploadDir: "./public/uploads",
    keepExtensions: true,
  });

  // Convert the Request (web) to a Node-readable stream
  const arrayBuffer = await req.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve) => {
    form.parse(buffer as any, async (err, fields, files) => {
      if (err) {
        console.error("Form parse error:", err);
        resolve(
          NextResponse.json({ message: "Upload failed" }, { status: 500 })
        );
        return;
      }

      const orderId = fields.orderId?.[0] || fields.orderId || "";
      const file = Array.isArray(files.receipt)
        ? files.receipt[0]
        : files.receipt;

      if (!orderId || !file) {
        resolve(
          NextResponse.json(
            { message: "Missing orderId or file" },
            { status: 400 }
          )
        );
        return;
      }

      const receiptUrl = file.filepath.replace(/^\.\/public/, "");
      const order = await Order.findByIdAndUpdate(
        orderId,
        {
          $set: {
            "meta.receiptUrl": receiptUrl,
            paymentMethod: "manual",
            paymentStatus: "pending",
          },
        },
        { new: true }
      );

      await ActivityLog.create({
        action: `Manual payment receipt uploaded for order ${orderId}`,
        entity: "Order",
        entityId: orderId,
      });

      resolve(NextResponse.json({ success: true, order, receiptUrl }));
    });
  });
}
