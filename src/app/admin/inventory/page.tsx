"use client";

import useSWR from "swr";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";

// ✅ Fetcher for SWR
const fetcher = (url: string) =>
  axios.get(url, { withCredentials: true }).then((r) => r.data);

export default function InventoryPage() {
  const { data: products, mutate, isLoading } = useSWR("/api/products", fetcher);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStock, setNewStock] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // ✅ Save stock change
  const saveStock = async (id: string) => {
    try {
      setSaving(true);
      await axios.put(
        `/api/products/${id}/stock`,
        { stock: newStock },
        { withCredentials: true }
      );
      toast.success("Stock updated!");
      setEditingId(null);
      mutate();
    } catch (err: any) {
      toast.error("Error updating stock");
      console.error("Stock update error:", err.response?.data || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !products)
    return <p className="text-center mt-10 text-gray-600">Loading inventory...</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📦 Inventory Management</h1>

      <table className="w-full bg-white rounded-xl shadow border-collapse">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-3 text-left">SKU</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Stock</th>
            <th className="p-3 text-left">Threshold</th>
            <th className="p-3 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {products?.map((p: any) => (
            <tr key={p._id} className="border-t hover:bg-gray-50">
              <td className="p-3">{p.sku || "—"}</td>
              <td className="p-3">{p.name}</td>

              {/* Stock cell */}
              <td
                className={`p-3 ${
                  p.stock <= (p.lowStockThreshold || 0)
                    ? "text-red-600 font-medium"
                    : ""
                }`}
              >
                {editingId === p._id ? (
                  <input
                    type="number"
                    defaultValue={p.stock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="border p-1 w-24 rounded text-center"
                  />
                ) : (
                  p.stock
                )}
              </td>

              {/* Threshold */}
              <td className="p-3">{p.lowStockThreshold ?? "—"}</td>

              {/* Actions */}
              <td className="p-3">
                {editingId === p._id ? (
                  <button
                    onClick={() => saveStock(p._id)}
                    disabled={saving}
                    className={`${
                      saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                    } text-white px-3 py-1 rounded`}
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setEditingId(p._id);
                      setNewStock(p.stock);
                    }}
                    className="text-blue-600 underline hover:text-blue-800"
                  >
                    Edit
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
