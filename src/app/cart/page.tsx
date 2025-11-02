"use client";

import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaTrash, FaArrowLeft } from "react-icons/fa";
import toast from "react-hot-toast";
import axios from "axios";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const router = useRouter();

const handleCheckout = async () => {
  if (cart.length === 0) {
    toast.error("Your cart is empty");
    return;
  }

  try {
    toast.loading("Initializing payment...");

    const items = cart.map((item) => ({
      productId: item._id,
      quantity: item.quantity,
    }));

    const res = await axios.post("/api/checkout/paystack", {
      items,
      email: "customer@example.com", // You can later replace this with logged-in user's email
      callbackUrl: `${window.location.origin}/order-success`,
    });

    toast.dismiss();

    if (res.data?.authorizationUrl) {
      clearCart();
      router.push(res.data.authorizationUrl); // Redirect to Paystack checkout
    } else {
      toast.error("Failed to initialize payment");
    }
  } catch (error) {
    console.error("Checkout Error:", error);
    toast.dismiss();
    toast.error("Error during checkout");
  }
};


  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

      <div className="space-y-4">
        {cart.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-4">
              {item.image ? (
                <div className="relative w-20 h-20">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                  No image
                </div>
              )}
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-gray-600">${item.price}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) =>
                  updateQuantity(item._id, parseInt(e.target.value) || 1)
                }
                className="w-16 border rounded-md text-center"
              />
              <button
                onClick={() => removeFromCart(item._id)}
                className="text-red-600 hover:text-red-800"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center mt-8 border-t pt-6">
        <p className="text-xl font-semibold">Total: ${total.toFixed(2)}</p>

        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={clearCart}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Clear Cart
          </button>
          <button
            onClick={handleCheckout}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
