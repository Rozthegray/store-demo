"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [loading, setLoading] = useState(false);

  async function fetchReviews() {
    try {
      setLoading(true);
      const res = await axios.get(`/api/reviews?approved=${tab === "approved"}`);
      setReviews(res.data.reviews || []);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }

  async function toggleApprove(id: string, approved: boolean) {
    try {
      await axios.put(`/api/reviews/${id}`, { approved });
      toast.success(approved ? "Approved" : "Unapproved");
      fetchReviews();
    } catch (err) {
      toast.error("Failed to update review");
    }
  }

  async function remove(id: string) {
    try {
      await axios.delete(`/api/reviews/${id}`);
      toast.success("Review deleted");
      fetchReviews();
    } catch (err) {
      toast.error("Failed to delete review");
    }
  }

  useEffect(() => {
    fetchReviews();
  }, [tab]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Reviews</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-4">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-2 rounded-md ${
            tab === "pending" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setTab("approved")}
          className={`px-4 py-2 rounded-md ${
            tab === "approved" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          Approved
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : reviews.length === 0 ? (
        <p className="text-gray-500">No {tab} reviews.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r._id} className="border p-4 rounded-lg">
              <p className="font-semibold">{r.userName}</p>
              <p className="text-yellow-500">{"★".repeat(r.rating)}</p>
              {r.title && <p className="italic">{r.title}</p>}
              <p className="text-sm text-gray-600">{r.comment}</p>
              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => toggleApprove(r._id, !r.approved)}
                  className={`px-3 py-1 rounded-md ${
                    r.approved
                      ? "bg-yellow-500 text-white"
                      : "bg-green-600 text-white"
                  }`}
                >
                  {r.approved ? "Unapprove" : "Approve"}
                </button>
                <button
                  onClick={() => remove(r._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded-md"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
