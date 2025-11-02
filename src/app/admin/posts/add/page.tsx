"use client";

import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface FormData {
  title: string;
  content: string;
  author: string;
  category?: string;
}

export default function AddPostPage() {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const router = useRouter();

  async function onSubmit(data: FormData) {
    try {
      const res = await axios.post("/api/posts", data);
      if (res.status === 201) {
        toast.success("✅ Post added successfully!");
        reset();
        router.push("/admin/posts");
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to add post");
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Add New Post</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Title</label>
          <input
            {...register("title", { required: true })}
            className="border w-full p-2 rounded"
            placeholder="Enter post title"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Content</label>
          <textarea
            {...register("content", { required: true })}
            className="border w-full p-2 rounded h-40"
            placeholder="Write your content..."
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Author</label>
          <input
            {...register("author", { required: true })}
            className="border w-full p-2 rounded"
            placeholder="Author name"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Category (optional)</label>
          <input
            {...register("category")}
            className="border w-full p-2 rounded"
            placeholder="Category"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Save Post
        </button>
      </form>
    </div>
  );
}
