"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Heart } from "react-feather"; // or from lucide-react
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";

export default function WishlistButton({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔍 Check if the product is already in wishlist
  useEffect(() => {
    if (!session) {
      setIsWishlisted(false);
      return;
    }

    let active = true;

    (async () => {
      try {
        const res = await axios.get("/api/wishlist");
        const items = res.data?.items || [];
        const found = items.some((i: any) => {
          const pid = i.productId?._id || i.productId;
          return String(pid) === String(productId);
        });
        if (active) setIsWishlisted(found);
      } catch (err) {
        console.error("Error checking wishlist:", err);
      }
    })();

    return () => {
      active = false;
    };
  }, [session, productId]);

  // ❤️ Toggle wishlist state
  async function toggle() {
    if (!session) {
      toast.error("Please sign in to use wishlist");
      return;
    }

    setLoading(true);
    try {
      if (isWishlisted) {
        await axios.delete(`/api/wishlist?productId=${productId}`);
        setIsWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        await axios.post("/api/wishlist", { productId });
        setIsWishlisted(true);
        toast.success("Added to wishlist");
      }
    } catch (err) {
      console.error("Wishlist toggle error:", err);
      toast.error("Failed to update wishlist");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="p-2 rounded-full hover:bg-gray-100 transition flex items-center"
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        size={18}
        className={isWishlisted ? "text-red-500" : "text-gray-400"}
        fill={isWishlisted ? "currentColor" : "none"}
      />
    </button>
  );
}
