"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OrderSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Optional: verify transaction or fetch order details here
    const timer = setTimeout(() => {
      router.push("/store");
    }, 4000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center">
      <h1 className="text-3xl font-bold text-green-600">🎉 Payment Successful!</h1>
      <p className="text-gray-700 mt-3">Your order has been confirmed and is being processed.</p>
      <p className="text-sm text-gray-500 mt-2">You’ll be redirected back to the store shortly...</p>
    </div>
  );
}
