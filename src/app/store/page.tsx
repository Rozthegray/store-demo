"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "@/components/ProductCard"; // ✅ Import the ProductCard
import { useCart } from "@/context/CartContext";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  description?: string;
  stock?: number;
}

export default function StorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await axios.get("/api/products");
        setProducts(res.data);
      } catch (err: any) {
        console.error("Error fetching products:", err);
        setError("Failed to fetch products.");
      }
    }
    fetchProducts();
  }, []);

  if (error)
    return (
      <div className="p-10 text-center text-red-500 font-semibold">
        {error}
      </div>
    );

  if (products.length === 0)
    return (
      <div className="p-10 text-center text-gray-500">
        No products available yet.
      </div>
    );

  return (
    <div className="p-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          _id={product._id}
          name={product.name}
          price={product.price}
          image={product.image}
          description={product.description}
        />
      ))}
    </div>
  );
}
