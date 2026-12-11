import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersListView } from "@/components/orders/OrdersListView";

export const metadata: Metadata = {
  title: "My Orders | Shri Hari Enterprises",
  description:
    "View your order history, payment status, and receipts at Shri Hari Enterprises.",
};

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
          Loading orders...
        </div>
      }
    >
      <OrdersListView />
    </Suspense>
  );
}
