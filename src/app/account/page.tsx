import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const user = session.user;

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold mb-6">Welcome, {user.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Info */}
        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Profile Info</h3>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
        </div>

        {/* Orders */}
        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Orders</h3>
          <Link
            href="/account/orders"
            className="text-blue-600 underline hover:text-blue-700"
          >
            View My Orders
          </Link>
        </div>

        {/* Wishlist */}
        <div className="p-4 bg-white shadow rounded">
          <h3 className="font-semibold mb-2">Wishlist</h3>
          <Link
            href="/account/wishlist"
            className="text-blue-600 underline hover:text-blue-700"
          >
            View My Wishlist
          </Link>
        </div>
      </div>
    </div>
  );
}
