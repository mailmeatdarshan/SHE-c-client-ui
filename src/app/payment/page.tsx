import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentStatusView } from "@/components/payment/PaymentStatusView";

export const metadata: Metadata = {
  title: "Payment Status | Shri Hari Enterprises",
  description:
    "View payment verification status and order receipt for your Shri Hari Enterprises purchase.",
};

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
          Loading payment status...
        </div>
      }
    >
      <PaymentStatusView />
    </Suspense>
  );
}
