import type { Metadata } from "next";
import { Suspense } from "react";
import { SingleOrderView } from "@/components/orders/SingleOrderView";

export const metadata: Metadata = {
  title: "Track Order | Shri Hari Enterprises",
  description:
    "Track live order status and view delivery and payment details at Shri Hari Enterprises.",
};

export default function SingleOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
          Loading order page...
        </div>
      }
    >
      <SingleOrderView />
    </Suspense>
  );
}
