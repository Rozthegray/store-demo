"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowPathIcon } from "@heroicons/react/24/solid";

type ThemeSettings = {
  accentColor: string;
  mode: "light" | "dark" | "custom";
  homepageType: "A" | "B";
};

export default function ThemeSettingsPage() {
  const [theme, setTheme] = useState<ThemeSettings>({
    accentColor: "#3b82f6",
    mode: "light",
    homepageType: "A",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch current theme settings
  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data?.theme) setTheme(data.theme);
      } catch (err) {
        console.error("Error loading theme settings:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme }),
      });
      if (!res.ok) throw new Error("Failed to save theme settings");
      toast.success("Theme settings updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Error saving settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        <ArrowPathIcon className="h-6 w-6 mr-2 animate-spin" />
        <p>Loading Theme Settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white shadow p-8 rounded-2xl">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">
        🎨 Theme & Appearance
      </h1>

      {/* Accent Color */}
      <div className="mb-8">
        <label className="block text-gray-600 font-medium mb-2">
          Accent Color
        </label>
        <input
          type="color"
          value={theme.accentColor}
          onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })}
          className="w-20 h-10 cursor-pointer border rounded"
        />
        <p className="text-sm text-gray-400 mt-2">
          Pick your dashboard’s accent color
        </p>
      </div>

      {/* Theme Mode */}
      <div className="mb-8">
        <label className="block text-gray-600 font-medium mb-2">
          Theme Mode
        </label>
        <div className="flex items-center gap-6">
          {["light", "dark", "custom"].map((mode) => (
            <label key={mode} className="flex items-center gap-2">
              <input
                type="radio"
                name="themeMode"
                value={mode}
                checked={theme.mode === mode}
                onChange={() => setTheme({ ...theme, mode: mode as ThemeSettings["mode"] })}
              />
              <span className="capitalize text-gray-700">{mode}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Homepage Type */}
      <div className="mb-8">
        <label className="block text-gray-600 font-medium mb-2">
          Homepage Type
        </label>
        <div className="flex items-center gap-6">
          {["A", "B"].map((type) => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="radio"
                name="homepageType"
                value={type}
                checked={theme.homepageType === type}
                onChange={() =>
                  setTheme({ ...theme, homepageType: type as ThemeSettings["homepageType"] })
                }
              />
              <span className="text-gray-700">Type {type}</span>
            </label>
          ))}
        </div>
        <p className="text-sm text-gray-400 mt-2">
          Preview homepage layouts before saving (coming soon)
        </p>
      </div>

      {/* Save Button */}
      <div className="text-right">
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-6 py-3 rounded-xl text-white font-medium ${
            saving ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {saving ? "Saving..." : "💾 Save Changes"}
        </button>
      </div>
    </div>
  );
}
