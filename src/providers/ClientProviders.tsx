"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import FloatingCartButton from "@/components/FloatingCartButton";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartProvider>
        <Navbar />
        <FloatingCartButton />
        {children}
        <Toaster position="top-right" />
      </CartProvider>
    </SessionProvider>
  );
}
