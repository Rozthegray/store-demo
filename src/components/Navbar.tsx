"use client";

import Link from "next/link";
import { FaShoppingCart } from "react-icons/fa";
import { User } from "react-feather"; // 🪶 Account icon
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { cart } = useCart();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-md sticky top-0 z-50">
      {/* 🏪 Logo */}
      <Link href="/" className="text-2xl font-bold text-gray-800">
        🏪 MyStore
      </Link>

      {/* 🔗 Nav Links */}
      <div className="flex items-center gap-6">
        <Link href="/store" className="text-gray-700 hover:text-blue-600">
          Store
        </Link>

        {/* 👤 Account Icon */}
        <Link href="/account" className="relative">
          <User className="text-gray-700 hover:text-blue-600" size={22} />
        </Link>

        {/* 🛒 Cart Icon */}
        <Link href="/cart" className="relative">
          <FaShoppingCart className="text-2xl text-gray-700 hover:text-blue-600" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
