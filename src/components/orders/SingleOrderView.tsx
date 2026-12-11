"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Banknote, Coins, LayoutDashboard, MapPin } from "lucide-react";
import { OrderStatusStepper } from "@/components/orders/OrderStatusStepper";

export function SingleOrderView() {
  const params = useParams<{ orderId: string }>();
  const orderId = typeof params?.orderId === "string" ? params.orderId : "";

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-neutral-950"
          >
            Shri Hari Enterprises
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href="/orders"
              className="text-neutral-600 hover:text-neutral-900"
            >
              My Orders
            </Link>
            <Link href="/shop" className="text-[#1773B0] hover:underline">
              Continue shopping
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="size-3.5" />
            Back to My Orders
          </Link>
        </div>

        {/* Order Tracking Stepper Card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          <div className="border-b border-neutral-100 pb-4">
            <h1 className="text-xl font-extrabold tracking-tight text-neutral-900">
              Order Tracking
            </h1>
            <p className="mt-1 text-xs text-neutral-500">
              Track the order status for{" "}
              <span className="font-mono font-semibold text-neutral-800">
                #{orderId}
              </span>
              .
            </p>
          </div>

          <div className="pt-6">
            <OrderStatusStepper activeStep={0} />
          </div>
        </section>

        {/* Two-column Details Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Delivery Address Card */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-neutral-100 px-5 py-4">
              <MapPin className="size-4 text-[#1773B0]" />
              <h2 className="text-sm font-bold text-neutral-900">
                Delivery Address
              </h2>
            </div>
            <div className="space-y-1.5 px-5 py-5 text-xs text-neutral-600">
              <p className="font-bold text-neutral-900">Customer details</p>
              <p>Delivery address will load once connected in the next step.</p>
            </div>
          </section>

          {/* Order Information Card */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-xs lg:col-span-2">
            <div className="border-b border-neutral-100 px-5 py-4">
              <h2 className="text-sm font-bold text-neutral-900">
                Your order information
              </h2>
            </div>

            <div className="space-y-4 px-5 py-5 text-xs">
              <div className="flex items-center gap-2 text-neutral-700">
                <LayoutDashboard className="size-4 text-neutral-500" />
                <span className="font-medium">Order reference:</span>
                <span className="font-mono font-semibold text-neutral-900">
                  {orderId}
                </span>
              </div>

              <div className="flex items-center gap-2 text-neutral-700">
                <Banknote className="size-4 text-neutral-500" />
                <span className="font-medium">Payment status:</span>
                <span className="capitalize text-neutral-900">Pending fetch</span>
              </div>

              <div className="flex items-center gap-2 text-neutral-700">
                <Coins className="size-4 text-neutral-500" />
                <span className="font-medium">Payment method:</span>
                <span className="text-neutral-900">—</span>
              </div>

              <div className="pt-2">
                <Link
                  href={`/payment?orderId=${encodeURIComponent(orderId)}`}
                  className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  View Payment Receipt
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
