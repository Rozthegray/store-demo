import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import { notFound } from "next/navigation";

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderType {
  _id: string;
  items: OrderItem[];
  amount: number;
  currency: string;
  paymentMethod?: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt?: string;
}

export default async function OrderDetail({
  params,
}: {
  params: { id: string };
}) {
  await connectToDatabase();

  const order = (await Order.findById(params.id).lean()) as
    | OrderType
    | null;
  if (!order) return notFound();

  const orderId = order._id?.toString().slice(-6) ?? "N/A";
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="max-w-4xl mx-auto mt-10 bg-white shadow-md rounded-xl p-6">
      <h1 className="text-2xl font-bold mb-4">Order #{orderId}</h1>

      <div className="text-gray-700 space-y-2">
        <p>
          <strong>Status:</strong> {order.orderStatus || "Unknown"}
        </p>
        <p>
          <strong>Payment:</strong> {order.paymentStatus || "Unknown"}
        </p>
        <p>
          <strong>Placed on:</strong>{" "}
          {order.createdAt
            ? new Date(order.createdAt).toLocaleString("en-NG", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "N/A"}
        </p>
      </div>

      {/* 🛍️ Items */}
      <div className="mt-6 border-t pt-4 space-y-3">
        {items.length > 0 ? (
          items.map((item, i) => (
            <div
              key={i}
              className="flex justify-between text-sm text-gray-800 border-b pb-2"
            >
              <p>
                {item.name || "Unknown"} × {item.quantity ?? 0}
              </p>
              <p>
                ₦
                {((item.price ?? 0) * (item.quantity ?? 0)).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-center">No items in this order.</p>
        )}
      </div>

      <p className="mt-6 font-semibold text-right text-lg">
        Total: ₦{(order.amount ?? 0).toLocaleString()}
      </p>
    </div>
  );
}
