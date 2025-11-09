"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState({
    language: "en",
    currency: "₦",
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(true);

  // 🟢 Fetch existing settings from backend
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get("/api/admin/site-settings");
        setSettings(res.data || {});
      } catch (err) {
        toast.error("Failed to fetch site settings");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      const res = await axios.post("/api/admin/site-settings", settings);
      if (res.data.success) toast.success("Site settings updated!");
    } catch (err) {
      toast.error("Failed to update site settings");
    }
  };

  if (loading) return <p>Loading site settings...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Site Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>General Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 🌍 Language Selector */}
          <div>
            <label className="block text-sm font-medium mb-1">Language</label>
            <Select
              value={settings.language}
              onValueChange={(v) => handleChange("language", v)}
            >
              <SelectTrigger className="w-60">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="yo">Yoruba</SelectItem>
                <SelectItem value="ig">Igbo</SelectItem>
                <SelectItem value="ha">Hausa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 💰 Currency Symbol */}
          <div>
            <label className="block text-sm font-medium mb-1">Currency Symbol</label>
            <Input
              value={settings.currency}
              onChange={(e) => handleChange("currency", e.target.value)}
              placeholder="₦ / $ / € / £"
              className="w-32"
            />
          </div>

          {/* ⚙️ Maintenance Mode */}
          <div className="flex items-center justify-between">
            <span>Maintenance Mode</span>
            <Switch
              checked={settings.maintenanceMode}
              onCheckedChange={(v) => handleChange("maintenanceMode", v)}
            />
          </div>

          <Button onClick={saveSettings}>Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
