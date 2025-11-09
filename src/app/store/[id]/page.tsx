// src/app/store/[id]/page.tsx
import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ReviewsSection from "@/components/ReviewsSection";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  stock?: number;
  description?: string;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>; // 👈 Make this a Promise
}) {
  const { id } = await params; // 👈 Await it before using
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  try {
    const res = await fetch(`${baseUrl}/api/products/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) return notFound();

    const data = await res.json();
    const product: Product = data.product || data;

    if (!product) return notFound();

    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 🖼 Product Image */}
          <div className="relative w-full h-72 md:h-96">
            <Image
              src={product.image || "/placeholder.png"}
              alt={product.name}
              fill
              priority
              className="object-cover rounded-2xl shadow-md"
            />
          </div>

          {/* 🧾 Product Details */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-gray-600 mb-2 text-lg">
                Category:{" "}
                <span className="font-medium text-gray-800">
                  {product.category}
                </span>
              </p>
              <p className="text-2xl font-semibold mb-4">
                ₦{product.price.toLocaleString()}
              </p>

              {product.stock !== undefined && (
                <p
                  className={`mb-4 text-sm ${
                    product.stock > 0
                      ? "text-green-600"
                      : "text-red-500 font-medium"
                  }`}
                >
                  {product.stock > 0
                    ? `In Stock (${product.stock} left)`
                    : "Out of Stock"}
                </p>
              )}

              {product.description && (
                <p className="text-gray-700 mb-6 leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            {/* 🛒 Add to Cart Button */}
            <div className="mt-4">
              <AddToCartButton product={product} />
            </div>
          </div>
        </div>

        {/* 💬 Reviews Section */}
        <div className="mt-10 border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>
          <ReviewsSection productId={product._id} />
        </div>
      </div>
    );
  } catch (err) {
    console.error("ProductPage fetch error:", err);
    return notFound();
  }
}
