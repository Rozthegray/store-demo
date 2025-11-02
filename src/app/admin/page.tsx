"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserGroupIcon, ShoppingBagIcon, NewspaperIcon, ArrowPathIcon } from "@heroicons/react/24/solid";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, products: 0, posts: 0 });
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch stats and recent activities
  useEffect(() => {
  async function fetchStatsAndLogs() {
    try {
      const [usersRes, productsRes, postsRes, logsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/products"),
        fetch("/api/posts"),
        fetch("/api/activity"),
      ]);

      const [users, products, posts, logs] = await Promise.all([
        usersRes.json(),
        productsRes.json(),
        postsRes.json(),
        logsRes.json(),
      ]);

      setStats({
        users: Array.isArray(users) ? users.length : 0,
        products: Array.isArray(products) ? products.length : 0,
        posts: Array.isArray(posts) ? posts.length : 0,
      });

      setActivities(logs); // real logs now
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  fetchStatsAndLogs();
}, []);

  const data = [
    { name: "Users", value: stats.users },
    { name: "Products", value: stats.products },
    { name: "Posts", value: stats.posts },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        <ArrowPathIcon className="h-6 w-6 mr-2 animate-spin" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-semibold mb-10 text-gray-800">📊 Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/users" className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition text-center">
          <UserGroupIcon className="h-10 w-10 mx-auto text-blue-500" />
          <h2 className="mt-3 text-lg font-medium text-gray-700">Total Users</h2>
          <p className="text-3xl font-bold mt-2">{stats.users}</p>
        </Link>

        <Link href="/admin/products" className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition text-center">
          <ShoppingBagIcon className="h-10 w-10 mx-auto text-green-500" />
          <h2 className="mt-3 text-lg font-medium text-gray-700">Total Products</h2>
          <p className="text-3xl font-bold mt-2">{stats.products}</p>
        </Link>

        <Link href="/admin/posts" className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition text-center">
          <NewspaperIcon className="h-10 w-10 mx-auto text-purple-500" />
          <h2 className="mt-3 text-lg font-medium text-gray-700">Total Posts</h2>
          <p className="text-3xl font-bold mt-2">{stats.posts}</p>
        </Link>
      </div>

      {/* Chart Section */}
      <div className="mt-12 bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">📈 Overview Chart</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity */}
      <div className="mt-12 bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">🕓 Recent Activity</h2>
       <ul className="divide-y divide-gray-200">
         {activities.length === 0 ? (
         <p className="text-gray-400">No recent activities yet.</p>
            ) : (
        activities.map((log: any) => (
      <li key={log._id} className="py-3 flex justify-between text-gray-600">
        <span>{log.action}</span>
        <span className="text-sm text-gray-400">
          {new Date(log.createdAt).toLocaleString()}
        </span>
      </li>
    ))
  )}
</ul>

      </div>

      {/* Manage Products Shortcut */}
      <div className="mt-10 text-center">
        <Link
          href="/admin/products"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition"
        >
          🛠️ Manage Products
        </Link>
      </div>

      <footer className="mt-10 text-center text-sm text-gray-500">
        <p>✨ Dashboard overview powered by Next.js, MongoDB, and Recharts</p>
      </footer>
    </div>
  );
}
