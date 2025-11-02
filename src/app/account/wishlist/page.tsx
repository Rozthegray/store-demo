// src/app/account/wishlist/page.tsx
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchWishlist() {
    try {
      setLoading(true);
      const res = await axios.get("/api/wishlist");
      setItems(res.data?.items || []);
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function remove(productId: string) {
    try {
      await axios.delete(`/api/wishlist?productId=${productId}`);
      setItems((s) => s.filter((i) => (i.productId?._id || i.productId) !== productId));
      toast.success("Removed from wishlist");
    } catch (err) {
      console.error("Remove wishlist error:", err);
      toast.error("Failed to remove");
    }
  }

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Wishlist</h1>
      {items.length === 0 ? (
        <p className="text-gray-500">Your wishlist is empty.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((it) => {
            const product = it.productId || it; // handle both populated and raw IDs
            const pid = product._id || product;
            return (
              <div key={pid} className="border p-4 rounded-lg">
                <Link href={`/store/${pid}`}>
                  <img src={product.image || "/placeholder.png"} alt={product.name} className="w-full h-40 object-cover rounded-md mb-2" />
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-gray-600">₦{product.price}</p>
                </Link>
                <div className="flex gap-3 mt-3">
                  <button onClick={() => remove(pid)} className="text-red-500 hover:underline">Remove</button>
                  <Link href={`/store/${pid}`} className="ml-auto bg-black text-white px-3 py-1 rounded">View</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
