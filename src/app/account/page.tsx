// src/app/account/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/account/ProfileForm";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  await connectToDatabase();
  const user = await User.findById(session.user.id).select("-passwordHash").lean();

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name || session.user.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Profile Info</h3>
          <p>Email: {user?.email || session.user.email}</p>
          <p>Role: {user?.role || session.user.role}</p>
        </div>

        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Orders</h3>
          <Link href="/account/orders" className="text-blue-600 underline hover:text-blue-700">View My Orders</Link>
        </div>

        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Wishlist</h3>
          <Link href="/account/wishlist" className="text-blue-600 underline hover:text-blue-700">View My Wishlist</Link>
        </div>
      </div>

      <div className="mt-8">
        {/* client form to edit profile */}
        {/* pass initial user data as prop */}
        {/* @ts-ignore */}
        <ProfileForm initialUser={user} />
      </div>
    </div>
  );
}
