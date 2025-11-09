// src/app/api/users/upload/route.ts
import { NextResponse } from "next/server";
import formidable from "formidable";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export const runtime = "edge"; // if you prefer, remove; formidable needs node runtime. (use serverless/native if needed)

export async function POST(req: Request) {
  // NOTE: Next.js route handlers + formidable require disabling body parsing in next config / using micro approach.
  // Simpler: accept base64 or file URL from client; below assumes client sends FormData via fetch.
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    // If running under Node runtime (not edge), parse FormData via formidable:
    const form = new formidable.IncomingForm();
    const parsed = await new Promise<any>((resolve, reject) => {
      // @ts-ignore
      form.parse(req as any, (err, fields, files) => {
        if (err) return reject(err);
        resolve({ fields, files });
      });
    });

    const file = parsed.files?.file;
    if (!file) return NextResponse.json({ message: "No file" }, { status: 400 });

    // path may be file.path
    const result = await cloudinary.uploader.upload(file.filepath || file.path, { folder: "profiles", quality: "auto", fetch_format: "auto" });

    // save URL to user
    await connectToDatabase();
    await User.findByIdAndUpdate(session.user.id, { profilePicture: result.secure_url });

    return NextResponse.json({ url: result.secure_url }, { status: 200 });
  } catch (err: any) {
    console.error("UPLOAD err", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
