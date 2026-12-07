import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | Shri Hari Enterprises",
  description:
    "Complete your Shri Hari Enterprises paints, thinners, and dyes order.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
          Loading checkout...
        </div>
      }
    >
      <CheckoutView />
    </Suspense>
  );
}
