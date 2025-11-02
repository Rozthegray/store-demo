"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

type ProductForm = {
  name: string;
  price: number;
  category: string;
  description: string;
  image?: string;
};

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { register, handleSubmit, reset } = useForm<ProductForm>();
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // 🔹 Fetch product data and prefill form
  useEffect(() => {
    if (!id) return;

    axios
      .get(`/api/products/${id}`)
      .then((res) => {
        if (res.data?.product) {
          const product = res.data.product;
          reset({
            name: product.name,
            price: product.price,
            category: product.category,
            description: product.description,
          });
          setImageUrl(product.image || "");
        } else {
          toast.error("Product not found");
          router.push("/admin/products");
        }
      })
      .catch(() => {
        toast.error("Failed to load product");
        router.push("/admin/products");
      })
      .finally(() => setLoading(false));
  }, [id, reset, router]);

  // 🖼️ Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("/api/upload", formData);
      setImageUrl(res.data.secure_url);
      toast.success("✅ Image uploaded successfully!");
    } catch (err) {
      console.error("❌ Upload failed:", err);
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  // 🟢 Submit updated product
  const onSubmit = async (data: ProductForm) => {
    try {
      const payload = { ...data, image: imageUrl || data.image };
      await axios.put(`/api/products/${id}`, payload);
      toast.success("✅ Product updated successfully!");
      router.push("/admin/products");
    } catch {
      toast.error("❌ Failed to update product");
    }
  };

  if (loading) return <p className="p-4 text-center">Loading product details...</p>;

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Edit Product</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <input
          {...register("name", { required: true })}
          placeholder="Product Name"
          className="border p-2 rounded"
        />

        <input
          {...register("price", { required: true, valueAsNumber: true })}
          type="number"
          placeholder="Price"
          className="border p-2 rounded"
        />

        <input
          {...register("category", { required: true })}
          placeholder="Category"
          className="border p-2 rounded"
        />

        <textarea
          {...register("description", { required: true })}
          placeholder="Description"
          className="border p-2 rounded h-24"
        />

        {/* 🖼️ Image Upload */}
        <div className="space-y-2">
          <label className="block font-medium">Product Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full border p-2 rounded"
          />

          {uploading && <p className="text-blue-500 text-sm">Uploading...</p>}

          {imageUrl && (
            <div className="relative mt-2">
              <img
                src={imageUrl}
                alt="Preview"
                className="w-40 h-40 object-cover rounded-lg border"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full px-2 text-xs"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="bg-green-500 text-white p-2 rounded hover:bg-green-600 disabled:opacity-50"
        >
          {uploading ? "Please wait..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
