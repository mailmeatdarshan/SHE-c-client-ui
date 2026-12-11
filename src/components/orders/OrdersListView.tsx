"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import { fetchMyOrders } from "@/lib/order-api";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useGetSelfQuery } from "@/lib/store/services/authApi";

const PAGE_SIZE = 10;

const PAYMENT_STATUS_BADGE: Record<string, string> = {
  paid: "bg-emerald-50 text-[#159D63] border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

function formatOrderDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OrdersListView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);

  const loginRedirectUrl = buildLoginRedirectUrl(
    buildCurrentPathWithQuery(pathname, searchParams)
  );
  const currentUser = useAppSelector(selectCurrentUser);
  const isAuthInitialized = useAppSelector(selectIsAuthInitialized);

  const { data: fetchedAuthUser, isFetching: isAuthFetching } = useGetSelfQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  );

  const authUser = fetchedAuthUser ?? currentUser;

  useEffect(() => {
    if (isAuthInitialized && !isAuthFetching && !authUser) {
      router.replace(loginRedirectUrl);
    }
  }, [authUser, isAuthFetching, isAuthInitialized, loginRedirectUrl, router]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-orders", authUser?.id, page],
    queryFn: () => fetchMyOrders({ page, limit: PAGE_SIZE }),
    enabled: Boolean(authUser),
  });

  if (!isAuthInitialized || isAuthFetching || !authUser || isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-4 text-center">
        <Loader2 className="size-7 animate-spin text-[#1773B0]" />
        <p className="text-sm font-semibold text-neutral-800">
          Loading your orders...
        </p>
      </div>
    );
  }

  const orders = data?.orders ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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
              href="/account"
              className="text-neutral-600 hover:text-neutral-900"
            >
              Account
            </Link>
            <Link href="/shop" className="text-[#1773B0] hover:underline">
              Continue shopping
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
              My Orders
            </h1>
            <p className="mt-1 text-xs text-neutral-600">
              {total} {total === 1 ? "order" : "orders"} placed under{" "}
              <span className="font-medium text-neutral-900">
                {authUser.email}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {isError ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle className="size-8 text-red-600" />
            <p className="mt-3 text-sm font-bold text-neutral-900">
              Could not load your orders
            </p>
            <p className="mt-1 text-xs text-neutral-600">
              {error instanceof Error
                ? error.message
                : "Please check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-md bg-[#1773B0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#136094]"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-neutral-200 bg-white p-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
              <ShoppingBag className="size-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900">
              No orders yet
            </h2>
            <p className="mt-1 text-xs text-neutral-600">
              Once you place an order, it will appear here with tracking and
              payment status.
            </p>
            <Link
              href="/shop"
              className="mt-6 rounded-md bg-[#1773B0] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#136094]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => {
              const badgeClasses =
                PAYMENT_STATUS_BADGE[order.paymentStatus] ??
                "bg-neutral-100 text-neutral-700 border-neutral-200";
              const totalUnits = order.cart.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const firstItem = order.cart[0]?.name ?? "Order items";
              const extraCount = Math.max(0, order.cart.length - 1);

              return (
                <div
                  key={order._id}
                  className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs transition-colors hover:border-neutral-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-neutral-900">
                          #{order._id}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClasses}`}
                        >
                          Payment: {order.paymentStatus}
                        </span>
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-neutral-700">
                          {order.orderStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-500">
                        {formatOrderDate(order.createdAt)} ·{" "}
                        {order.paymentMode === "cod"
                          ? "Pay on Delivery"
                          : "Online (Razorpay)"}
                      </p>
                    </div>

                    <p className="text-base font-extrabold text-neutral-900">
                      ₹{order.total.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 text-neutral-700">
                      <Package className="size-4 shrink-0 text-[#1773B0]" />
                      <span>
                        <strong className="text-neutral-900">
                          {firstItem}
                        </strong>
                        {extraCount > 0 ? ` + ${extraCount} more` : ""} ·{" "}
                        {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <Link
                        href={`/orders/${encodeURIComponent(order._id)}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#1773B0] hover:underline"
                      >
                        <span>Track Order</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                      <Link
                        href={`/payment?orderId=${encodeURIComponent(order._id)}`}
                        className="font-medium text-neutral-600 hover:text-neutral-900 hover:underline"
                      >
                        Receipt
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs">
                <p className="text-neutral-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || isFetching}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 font-semibold text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronLeft className="size-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages || isFetching}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 font-semibold text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
