"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

export default function SupervisorsPage() {
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function loadSupervisors() {
    const res = await axios.get("/api/setting/supervisors");
    setSupervisors(res.data.data);
  }

  useEffect(() => {
    loadSupervisors();
  }, []);

  async function addSupervisor() {
    setLoading(true);
    try {
      await axios.post("/api/setting/supervisors", form);
      toast.success("Supervisor added");
      setForm({ username: "", email: "", password: "" });
      loadSupervisors();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Error adding supervisor");
    } finally {
      setLoading(false);
    }
  }

  async function updatePermissions(id: string, key: string, value: boolean) {
    const updated = supervisors.map((s) =>
      s._id === id ? { ...s, permissions: { ...s.permissions, [key]: value } } : s
    );
    setSupervisors(updated);
    await axios.put("/api/setting/supervisors", {
      id,
      permissions: updated.find((s) => s._id === id)?.permissions,
    });
  }

  async function deleteSupervisor(id: string) {
    if (!confirm("Delete this supervisor?")) return;
    await axios.delete("/api/setting/supervisors", { data: { id } });
    toast.success("Deleted");
    loadSupervisors();
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardContent className="space-y-3">
          <h2 className="text-xl font-semibold">Add Supervisor</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <Input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
            <Input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <Button onClick={addSupervisor} disabled={loading}>
            {loading ? "Adding..." : "Add Supervisor"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {supervisors.map((s) => (
          <Card key={s._id}>
            <CardContent className="flex justify-between items-center flex-wrap gap-3 p-4">
              <div>
                <p className="font-semibold">{s.username}</p>
                <p className="text-sm text-gray-500">{s.email}</p>
              </div>
              <div className="flex gap-4 items-center">
                {Object.keys(s.permissions || {}).map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <Switch
                      checked={s.permissions[key]}
                      onCheckedChange={(v) => updatePermissions(s._id, key, v)}
                    />
                    <span className="text-sm">{key.replace("_", " ")}</span>
                  </div>
                ))}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteSupervisor(s._id)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
