"use client";
import React, { useState } from "react";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import axios from "axios";

type Address = {
  _id?: string;
  street: string;
  city: string;
  state?: string;
  country?: string;
  zip?: string;
};

export default function ProfileForm({ initialUser }: any) {
  const [form, setForm] = useState({
    username: initialUser?.username || "",
    mobile: initialUser?.mobile || "",
    profilePicture: initialUser?.profilePicture || "",
  });
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Save failed");
      }
      toast.success("Profile saved");
    } catch (err: any) {
      toast.error(err.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/users/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setForm((s) => ({ ...s, profilePicture: data.url }));
      toast.success("Uploaded");
    } catch (err: any) {
      toast.error(err.message || "Upload error");
    }
  }

  return (
    <div className="mt-6 p-6 bg-white rounded shadow max-w-2xl">
      <h2 className="text-lg font-semibold mb-4">Edit Profile</h2>

      <div className="flex items-center gap-4 mb-4">
        {form.profilePicture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={form.profilePicture} alt="avatar" className="w-20 h-20 rounded-full object-cover" />
        ) : (
          <div className="w-20 h-20 bg-gray-200 rounded-full" />
        )}
        <input type="file" accept="image/*" onChange={handleUpload} />
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Username</label>
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full border p-2 rounded" />
        </div>
        <div>
          <label className="block text-sm font-medium">Mobile</label>
          <input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full border p-2 rounded" />
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={save} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
            {loading ? "Saving..." : "Save profile"}
          </button>
          <button onClick={() => signOut()} className="border px-4 py-2 rounded">Logout</button>
          <a href="/account/change-password" className="ml-2 underline text-sm">Change password</a>
          <a href="/account/addresses" className="ml-2 underline text-sm">Manage addresses</a>
          <a href="/account/reviews" className="ml-2 underline text-sm">My reviews</a>
        </div>
      </div>
    </div>
  );
}
