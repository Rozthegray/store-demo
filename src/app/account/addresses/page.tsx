"use client";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

type Address = { _id?: string; street: string; city: string; state?: string; country?: string; zip?: string };

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Address | null>(null);

  useEffect(() => { fetchAddresses(); }, []);

  async function fetchAddresses() {
    setLoading(true);
    const res = await fetch("/api/users/addresses");
    const data = await res.json();
    setAddresses(data.addresses || []);
    setLoading(false);
  }

  async function saveAddress(e: any) {
    e.preventDefault();
    const body = editing;
    const res = await fetch("/api/users/addresses", { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } });
    if (!res.ok) return toast.error("Save failed");
    toast.success("Saved");
    fetchAddresses();
    setEditing(null);
  }

  async function remove(id: string) {
    const res = await fetch("/api/users/addresses", { method: "DELETE", body: JSON.stringify({ id }), headers: { "Content-Type": "application/json" } });
    if (!res.ok) return toast.error("Delete failed");
    toast.success("Deleted");
    fetchAddresses();
  }

  return (
    <div className="max-w-2xl mx-auto mt-12 p-6 bg-white rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Shipping addresses</h2>

      {loading ? <p>Loading...</p> : (
        <div className="space-y-3">
          {addresses.map(a => (
            <div key={a._id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-medium">{a.street}</div>
                <div className="text-sm text-gray-600">{a.city} {a.state ? `, ${a.state}` : ""} {a.country}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(a)} className="text-sm underline">Edit</button>
                <button onClick={() => remove(a._id!)} className="text-sm text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <h3 className="font-semibold mb-2">{editing ? "Edit address" : "Add address"}</h3>
        <form onSubmit={saveAddress} className="space-y-2">
          <input value={editing?.street || ""} onChange={(e)=> setEditing({...editing!, street: e.target.value})} required placeholder="Street" className="w-full p-2 border rounded" />
          <input value={editing?.city || ""} onChange={(e)=> setEditing({...editing!, city: e.target.value})} required placeholder="City" className="w-full p-2 border rounded" />
          <input value={editing?.state || ""} onChange={(e)=> setEditing({...editing!, state: e.target.value})} placeholder="State" className="w-full p-2 border rounded" />
          <input value={editing?.country || ""} onChange={(e)=> setEditing({...editing!, country: e.target.value})} placeholder="Country" className="w-full p-2 border rounded" />
          <input value={editing?.zip || ""} onChange={(e)=> setEditing({...editing!, zip: e.target.value})} placeholder="ZIP" className="w-full p-2 border rounded" />
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
            <button type="button" onClick={() => setEditing({ street: "", city: "", state: "", country: "", zip: "" })} className="border px-4 py-2 rounded">Clear</button>
          </div>
        </form>
      </div>
    </div>
  );
}
