"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await fetch("/api/posts");
        const data = await res.json();

        console.log("Fetched posts:", data); // ✅ check in browser console
        if (Array.isArray(data)) {
          setPosts(data);
        } else {
          console.warn("Unexpected API format:", data);
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  if (loading) {
    return <p className="text-gray-500 p-6">Loading posts...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">📰 Blog Posts</h1>
        <Link
          href="/admin/posts/add"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          ➕ Add New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-400">No posts found yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <div
              key={post._id}
              className="bg-white shadow rounded-lg p-4 hover:shadow-lg transition"
            >
              <h2 className="text-lg font-semibold text-gray-700">{post.title}</h2>
              <p className="text-gray-500 text-sm mt-1">
                {post.category || "Uncategorized"}
              </p>
              <p className="text-gray-600 mt-2 line-clamp-3">{post.content}</p>
              <div className="flex justify-between items-center mt-4">
                <Link
                  href={`/admin/posts/edit/${post._id}`}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </Link>
                <span className="text-xs text-gray-400">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
