"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "react-hot-toast";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

export default function PoliciesSettingsPage() {
  const [policies, setPolicies] = useState({ privacy: "", terms: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing policies
  useEffect(() => {
    async function fetchPolicies() {
      try {
        const res = await fetch("/api/admin/policies");
        if (!res.ok) throw new Error("Failed to fetch policies");
        const data = await res.json();
        setPolicies(data);
      } catch (e) {
        console.error(e);
        toast.error("Could not load policies");
      } finally {
        setLoading(false);
      }
    }
    fetchPolicies();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(policies),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Policies saved successfully!");
    } catch (err) {
      toast.error("Error saving policies");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        <ArrowPathIcon className="h-6 w-6 mr-2 animate-spin" />
        <p>Loading policy editor...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-semibold mb-8 text-gray-800">📜 Site Policies</h1>

      {/* Privacy Policy Editor */}
      <section className="bg-white p-6 rounded-2xl shadow mb-10">
        <h2 className="text-xl font-semibold mb-3 text-gray-700">Privacy Policy</h2>
        <ReactQuill
          theme="snow"
          value={policies.privacy}
          onChange={(value) => setPolicies({ ...policies, privacy: value })}
          className="h-64 mb-8"
        />
      </section>

      {/* Terms & Conditions Editor */}
      <section className="bg-white p-6 rounded-2xl shadow mb-10">
        <h2 className="text-xl font-semibold mb-3 text-gray-700">Terms & Conditions</h2>
        <ReactQuill
          theme="snow"
          value={policies.terms}
          onChange={(value) => setPolicies({ ...policies, terms: value })}
          className="h-64 mb-8"
        />
      </section>

      <div className="text-center">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "💾 Save Policies"}
        </button>
      </div>

      <footer className="mt-10 text-center text-sm text-gray-500">
        <p>Rich-text policy editor powered by React Quill</p>
      </footer>
    </div>
  );
}
