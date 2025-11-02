import { connectToDatabase } from "@/lib/mongodb";
import Post from "@/models/Post";
import { NextResponse } from "next/server";

// GET all posts
export async function GET() {
  try {
    await connectToDatabase();
    const posts = await Post.find().sort({ createdAt: -1 });
    return NextResponse.json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json({ message: "Failed to fetch posts" }, { status: 500 });
  }
}

// POST new post
export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const newPost = await Post.create(body);
    return NextResponse.json(newPost, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to add post", error: error.message }, { status: 500 });
  }
}
