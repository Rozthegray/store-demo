"use client";

import Image from "next/image";
import { FaCartPlus } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import WishlistButton from "@/components/WishlistButton";

type ProductProps = {
  _id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
};

export default function ProductCard({
  _id,
  name,
  price,
  image,
  description,
}: ProductProps) {
  const { addToCart } = useCart();
  const router = useRouter();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent accidental navigation
    addToCart({
      _id,
      name,
      price,
      image: image || "/placeholder.png",
    });
  };

  const imageSrc =
    image && image.startsWith("http") ? image : "/placeholder.png";

  return (
    <div
      onClick={() => router.push(`/store/${_id}`)}
      className="bg-white shadow rounded-xl p-4 flex flex-col justify-between hover:shadow-lg transition cursor-pointer"
    >
      <div className="relative w-full h-48 overflow-hidden rounded-lg">
        <Image
          src={imageSrc}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Info + Wishlist */}
      <div className="flex justify-between items-start mt-3">
        <div>
          <h3 className="font-semibold text-lg truncate">{name}</h3>
          <p className="text-gray-600 font-medium">₦{price}</p>
          {description && (
            <p className="text-gray-500 text-sm mt-1 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        {/* ❤️ Wishlist Button */}
        <WishlistButton productId={_id} />
      </div>

      {/* 🛒 Add to Cart */}
      <button
        onClick={handleAddToCart}
        className="mt-4 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        <FaCartPlus /> Add to Cart
      </button>
    </div>
  );
}
