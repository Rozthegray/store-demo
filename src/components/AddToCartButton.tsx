"use client";

import { useCart } from "@/context/CartContext";

interface Product {
  _id: string;
  name: string;
  price: number;
  image?: string;
}

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useCart();

  return (
    <button
      onClick={() =>
        addToCart({
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image || "/placeholder.png",
        })
      }
      className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
    >
      Add to Cart
    </button>
  );
}
