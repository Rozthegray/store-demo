"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const providers = [
  { value: "gmail", label: "Gmail" },
  { value: "sendgrid", label: "SendGrid" },
  { value: "mailgun", label: "Mailgun" },
  { value: "resend", label: "Resend" },
  { value: "custom", label: "Custom SMTP" },
];

export default function EmailSettingsPage() {
  const [provider, setProvider] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Load saved settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get("/api/email-settings");
        if (res.data) {
          setProvider(res.data.provider || "");
          setFromEmail(res.data.fromEmail || "");
          setApiKey("••••••••••••");
        }
      } catch {
        toast.error("Failed to load settings");
      }
    };
    fetchSettings();
  }, []);

  // Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider || !apiKey || !fromEmail)
      return toast.error("All fields are required");

    try {
      setLoading(true);
      const res = await axios.post("/api/email-settings", {
        provider,
        apiKey,
        fromEmail,
      });
      toast.success("Settings saved successfully");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  // Test email
  const handleTest = async () => {
    if (!testEmail) return toast.error("Enter a test email address");
    try {
      setLoading(true);
      const res = await axios.post("/api/notifications/test", { to: testEmail });
      toast.success(res.data.message || "Test email sent!");
    } catch {
      toast.error("Failed to send test email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-xl shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Email Settings</h1>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Provider */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Provider
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Select Provider</option>
            {providers.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* From Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            From Email
          </label>
          <input
            type="email"
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* API Key */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter or update API key"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 rounded-md text-white font-medium transition ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Saving..." : "Save Settings"}
        </button>
      </form>

      <hr className="my-6" />

      {/* Test Email */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Send Test Email
        </h2>
        <input
          type="email"
          placeholder="Enter test email"
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={handleTest}
          disabled={loading}
          className={`w-full py-2 rounded-md text-white font-medium transition ${
            loading
              ? "bg-green-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Sending..." : "Send Test Email"}
        </button>
      </div>
    </div>
  );
}
