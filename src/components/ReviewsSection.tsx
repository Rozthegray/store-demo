"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import toast from "react-hot-toast";

interface Review {
  _id: string;
  userName?: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
}

export default function ReviewsSection({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: "", comment: "" });

  // ✅ Fetch approved reviews for product
  useEffect(() => {
    if (!productId) return;
    const fetchReviews = async () => {
      try {
        const res = await axios.get(`/api/reviews?productId=${productId}`);
        // Ensure reviews is always an array
        const data = Array.isArray(res.data)
          ? res.data
          : res.data.reviews || [];
        setReviews(data);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        toast.error("Failed to load reviews");
      }
    };
    fetchReviews();
  }, [productId]);

  // ✅ Submit new review
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return toast.error("Please sign in to leave a review");

    try {
      setLoading(true);
      await axios.post("/api/reviews", {
        productId,
        rating: form.rating,
        title: form.title,
        comment: form.comment,
      });

      toast.success("Review submitted! Awaiting admin approval.");
      setForm({ rating: 5, title: "", comment: "" });

      // Re-fetch approved reviews after submission
      const updated = await axios.get(`/api/reviews?productId=${productId}`);
      const data = Array.isArray(updated.data)
        ? updated.data
        : updated.data.reviews || [];
      setReviews(data);
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error("Failed to submit review");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10">
      <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>

      {/* ✅ Show Reviews */}
      {reviews.length === 0 ? (
        <p className="text-gray-500">No reviews yet. Be the first!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r._id} className="border p-4 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-medium">{r.userName || "Anonymous"}</h3>
                <div className="text-yellow-500 text-sm">
                  {"★".repeat(r.rating)}
                  <span className="text-gray-300">
                    {"★".repeat(5 - r.rating)}
                  </span>
                </div>
              </div>
              {r.title && <p className="font-semibold">{r.title}</p>}
              <p className="text-gray-600">{r.comment}</p>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Review Form */}
      {session ? (
        <form onSubmit={handleSubmit} className="mt-8 border-t pt-6">
          <h3 className="text-lg font-medium mb-3">Write a Review</h3>

          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Rating</label>
            <select
              value={form.rating}
              onChange={(e) =>
                setForm((f) => ({ ...f, rating: Number(e.target.value) }))
              }
              className="border rounded-lg p-2 w-24"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Title (optional)"
            value={form.title}
            onChange={(e) =>
              setForm((f) => ({ ...f, title: e.target.value }))
            }
            className="border rounded-lg p-2 w-full mb-3"
          />

          <textarea
            placeholder="Write your review..."
            value={form.comment}
            onChange={(e) =>
              setForm((f) => ({ ...f, comment: e.target.value }))
            }
            className="border rounded-lg p-2 w-full mb-3"
            rows={4}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      ) : (
        <p className="text-gray-500 mt-6">
          Please{" "}
          <span className="font-medium text-blue-600 cursor-pointer">
            sign in
          </span>{" "}
          to leave a review.
        </p>
      )}
    </div>
  );
}
