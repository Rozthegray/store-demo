import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authOptions } from "../../api/auth/[...nextauth]/route";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/orders/user`, {
    method: "GET",
    headers: { Cookie: cookieHeader },
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Error loading user orders:", await res.text());
    return (
      <div className="text-center mt-20 text-red-600">
        Error loading your orders.
      </div>
    );
  }

  const orders = await res.json();
  const ordersArray = Array.isArray(orders) ? orders : [];

  return (
    <div className="max-w-5xl mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {ordersArray.length > 0 ? (
              ordersArray.map((order: any) => (
                <tr key={order._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">
                    <a
                      href={`/account/orders/${order._id}`}
                      className="text-blue-600 underline"
                    >
                      #{order._id.slice(-6)}
                    </a>
                  </td>
                  <td className="p-3">₦{order.amount?.toLocaleString()}</td>
                  <td className="p-3 capitalize">{order.paymentStatus}</td>
                  <td className="p-3">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-4 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
