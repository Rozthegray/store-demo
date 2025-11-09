"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SessionProvider, useSession, signOut } from "next-auth/react";
import {
  HomeIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  NewspaperIcon,
  CubeIcon,
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon,
  EnvelopeIcon,
  ChatBubbleLeftEllipsisIcon,
} from "@heroicons/react/24/solid";
import clsx from "clsx";

// ✅ Wrap AdminContent in SessionProvider
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminContent>{children}</AdminContent>
    </SessionProvider>
  );
}

function AdminContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // 🔐 Protect admin routes
  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
    } else if (session.user.role !== "admin") {
      router.push("/auth/unauthorized");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;
  }

  const links = [
    { href: "/admin", label: "Dashboard", icon: HomeIcon },
    { href: "/admin/users", label: "Users", icon: UserGroupIcon },
    { href: "/admin/products", label: "Products", icon: ShoppingBagIcon },
    { href: "/admin/posts", label: "Posts", icon: NewspaperIcon },
    { href: "/admin/inventory", label: "Inventory", icon: CubeIcon },
    { href: "/admin/reviews", label: "Review", icon: ChatBubbleLeftEllipsisIcon },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg hidden md:flex flex-col justify-between">
        <div>
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-700">Admin Panel</h2>
            <p className="text-sm text-gray-400">Control Center</p>
          </div>

          <nav className="flex-1 mt-6">
            <ul className="space-y-1">
              {links.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={clsx(
                      "flex items-center gap-3 px-6 py-3 text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition",
                      pathname === href && "bg-blue-100 text-blue-600 font-semibold"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                </li>
              ))}

              {/* ⚙️ Settings with collapsible submenu */}
              <li>
                <button
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  className={clsx(
                    "flex w-full items-center justify-between px-6 py-3 text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition",
                    pathname.startsWith("/admin/settings") &&
                      "bg-blue-100 text-blue-600 font-semibold"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Cog6ToothIcon className="h-5 w-5" />
                    Settings
                  </div>
                  <span className="text-sm">
                    {settingsOpen ? "▾" : "▸"}
                  </span>
                </button>

               {settingsOpen && (
  <ul className="ml-8 mt-1 space-y-1">
    {[
      { href: "/admin/settings", label: "Dashboard" },
      { href: "/admin/settings/theme", label: "Theme & Appearance" },
      { href: "/admin/settings/payment", label: "Payment Gateways" },
      { href: "/admin/settings/site", label: "Localization & Site" },
      { href: "/admin/settings/policies", label: "Policies" },
      { href: "/admin/settings/supervisors", label: "Supervisors" },
    ].map(({ href, label }) => (
      <li key={href}>
        <Link
          href={href}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 text-gray-600 rounded-md hover:bg-blue-50 hover:text-blue-600 transition",
            pathname === href && "bg-blue-100 text-blue-600 font-semibold"
          )}
        >
          {label}
        </Link>
      </li>
    ))}
  </ul>
)}

              </li>
            </ul>
          </nav>
        </div>

        {/* Sign Out */}
        <button
          onClick={() => signOut({ callbackUrl: "/auth/signin" })}
          className="flex items-center gap-3 px-6 py-3 m-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          <ArrowRightOnRectangleIcon className="h-5 w-5" />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">{children}</main>
    </div>
  );
}
