"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

export default function EditPostPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      title: "",
      content: "",
      author: "",
      category: "",
    },
  });

  // ✅ Fetch the post when the page loads
  useEffect(() => {
    if (!id) return;

    axios
      .get(`/api/posts/${id}`)
      .then((res) => {
        if (res.data?.post) {
          reset(res.data.post);
        } else {
          toast.error("⚠️ Post not found");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching post:", err);
        toast.error("❌ Failed to load post");
        setLoading(false);
      });
  }, [id, reset]);

  // ✅ Update handler
  const onSubmit = async (data: any) => {
    try {
      await axios.put(`/api/posts/${id}`, data);
      toast.success("✅ Post updated!");
      router.push("/admin/posts");
    } catch (err) {
      console.error("Error updating post:", err);
      toast.error("❌ Update failed");
    }
  };

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Edit Post</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <input
          {...register("title")}
          placeholder="Title"
          className="border p-2 rounded"
        />

        <input
          {...register("author")}
          placeholder="Author"
          className="border p-2 rounded"
        />

        <input
          {...register("category")}
          placeholder="Category"
          className="border p-2 rounded"
        />

        <textarea
          {...register("content")}
          placeholder="Write your content..."
          className="border p-2 rounded h-40"
        />

        <button
          type="submit"
          className="bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
