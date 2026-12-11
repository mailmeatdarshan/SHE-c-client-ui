"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import { fetchOrderById, type OrderDetails } from "@/lib/order-api";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useGetSelfQuery } from "@/lib/store/services/authApi";

type PaymentOutcome = "success" | "failed" | "pending";

const PAYMENT_MODE_LABELS: Record<OrderDetails["paymentMode"], string> = {
  card: "Razorpay (Cards / UPI / NetBanking)",
  shop_pay: "Razorpay (Shop Pay)",
  apple_pay: "Razorpay (UPI / Instant Pay)",
  paypal: "Razorpay (Online)",
  afterpay: "Razorpay (NetBanking / NEFT)",
  cod: "Pay on Delivery (COD)",
};

const SHIPPING_METHOD_LABELS: Record<OrderDetails["shippingMethod"], string> = {
  standard: "Standard Trade Dispatch (3–5 business days)",
  express: "Express Industrial Freight (1–2 business days)",
};

const OUTCOME_CONFIG: Record<
  PaymentOutcome,
  {
    badgeBg: string;
    badgeText: string;
    pillLabel: string;
    heading: string;
  }
> = {
  success: {
    badgeBg: "bg-emerald-50 text-[#159D63]",
    badgeText: "text-[#159D63]",
    pillLabel: "Payment Confirmed",
    heading: "Thank you for your order!",
  },
  failed: {
    badgeBg: "bg-red-50 text-red-600",
    badgeText: "text-red-600",
    pillLabel: "Payment Failed",
    heading: "Payment could not be completed",
  },
  pending: {
    badgeBg: "bg-amber-50 text-amber-600",
    badgeText: "text-amber-700",
    pillLabel: "Payment Pending",
    heading: "Awaiting payment confirmation",
  },
};

function resolvePaymentOutcome(
  order: OrderDetails | undefined,
  successParam: string | null
): PaymentOutcome {
  if (order) {
    if (order.paymentMode === "cod") {
      return successParam === "false" ? "failed" : "success";
    }
    if (order.paymentStatus === "paid") {
      return "success";
    }
    if (order.paymentStatus === "failed" || successParam === "false") {
      return "failed";
    }
    return "pending";
  }

  return successParam === "true" ? "pending" : "failed";
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function PaymentPageHeader() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight text-neutral-950"
        >
          Shri Hari Enterprises
        </Link>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link href="/account" className="text-neutral-600 hover:text-neutral-900">
            Account
          </Link>
          <Link href="/shop" className="text-[#1773B0] hover:underline">
            Continue shopping
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PaymentStatusView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId")?.trim() || "";
  const successParam = searchParams.get("success");
  const reasonParam = searchParams.get("reason")?.trim() || "";
  const paymentIdParam = searchParams.get("paymentId")?.trim() || "";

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
    data: order,
    isLoading: isOrderLoading,
    isFetching: isOrderRefreshing,
    isError: isOrderError,
    error: orderError,
    refetch,
  } = useQuery({
    queryKey: ["order-details", orderId, authUser?.id],
    queryFn: () => fetchOrderById(orderId),
    enabled: Boolean(authUser && orderId),
    retry: 1,
  });

  if (
    !isAuthInitialized ||
    isAuthFetching ||
    !authUser ||
    (Boolean(orderId) && isOrderLoading)
  ) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-neutral-900">
        <PaymentPageHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
          <Loader2 className="size-7 animate-spin text-[#1773B0]" />
          <p className="text-sm font-semibold text-neutral-800">
            Checking your payment status...
          </p>
        </main>
      </div>
    );
  }

  if (!orderId && successParam !== "false") {
    return (
      <div className="flex min-h-screen flex-col bg-white text-neutral-900">
        <PaymentPageHeader />
        <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-neutral-900">
            No order specified
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Start from your bag or checkout to place a new order.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/checkout"
              className="rounded-md bg-[#1773B0] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#136094]"
            >
              Go to Checkout
            </Link>
            <Link
              href="/shop"
              className="rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Browse Catalog
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (orderId && isOrderError) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-neutral-900">
        <PaymentPageHeader />
        <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="size-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900">
              Unable to load order details
            </h1>
            <p className="mt-1 text-xs text-neutral-600">
              {orderError instanceof Error
                ? orderError.message
                : "Could not verify this order with the server."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 rounded-md bg-[#1773B0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#136094]"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
            <Link
              href="/checkout"
              className="rounded-md border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Back to Checkout
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const outcome = resolvePaymentOutcome(order, successParam);
  const config = OUTCOME_CONFIG[outcome];
  const customerObj =
    order && typeof order.customerId === "object" ? order.customerId : null;
  const customerName = customerObj
    ? `${customerObj.firstName ?? ""} ${customerObj.lastName ?? ""}`.trim()
    : `${authUser.firstname ?? ""} ${authUser.lastname ?? ""}`.trim();
  const customerEmail = customerObj?.email || authUser.email;
  const transactionRef =
    order?.paymentTransactionId || paymentIdParam || order?.paymentId || null;

  const isCodOrder = order?.paymentMode === "cod";
  const subtitle =
    outcome === "success"
      ? isCodOrder
        ? `Order confirmed for ${customerName || "you"} — payment will be collected on delivery.`
        : `Payment verified for ${customerName || "you"}. Receipt details will be sent to ${customerEmail}.`
      : outcome === "failed"
        ? reasonParam ||
          "Your payment did not go through. Your cart items remain safe so you can retry right away."
        : "Your order is awaiting payment confirmation. If money was debited via UPI or bank transfer, click Refresh Status in a few seconds.";

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <PaymentPageHeader />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className={`flex size-14 items-center justify-center rounded-full ${config.badgeBg}`}
            >
              {outcome === "success" ? (
                <CheckCircle2 className="size-8" />
              ) : outcome === "failed" ? (
                <XCircle className="size-8" />
              ) : (
                <Clock className="size-8" />
              )}
            </div>

            <span
              className={`mt-3 text-xs font-bold uppercase tracking-wider ${config.badgeText}`}
            >
              {isCodOrder && outcome === "success"
                ? "Order Placed (COD)"
                : config.pillLabel}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-900">
              {config.heading}
            </h1>
            <p className="mt-2 max-w-lg text-sm text-neutral-600">{subtitle}</p>
          </div>

          {order && (
            <div className="mt-8 space-y-6 border-t border-neutral-200 pt-6">
              {/* Key order metadata */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-neutral-500">Order ID</p>
                  <p className="mt-0.5 font-mono font-semibold text-neutral-900">
                    {order._id}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">Order &amp; Payment Status</p>
                  <p className="mt-0.5 font-semibold capitalize text-neutral-900">
                    {order.orderStatus} · {order.paymentStatus}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">Payment Method</p>
                  <p className="mt-0.5 font-medium text-neutral-900">
                    {PAYMENT_MODE_LABELS[order.paymentMode]}
                  </p>
                </div>
                {transactionRef && (
                  <div>
                    <p className="text-neutral-500">Payment Reference</p>
                    <p className="mt-0.5 font-mono font-medium text-neutral-900">
                      {transactionRef}
                    </p>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <p className="text-neutral-500">Delivery Address</p>
                  <p className="mt-0.5 font-medium text-neutral-900">
                    {customerName ? `${customerName} · ` : ""}
                    {order.address}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    {SHIPPING_METHOD_LABELS[order.shippingMethod]}
                  </p>
                </div>
              </div>

              {/* Itemized line items */}
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-neutral-900">
                  <PackageCheck className="size-4 text-[#1773B0]" />
                  Order Items ({order.cart.length})
                </h2>
                <ul className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
                  {order.cart.map((item, index) => (
                    <li
                      key={`${item.productId}-${item.packSize ?? index}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-neutral-900">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-neutral-500">
                          {item.packSize ? `${item.packSize} · ` : ""}Qty{" "}
                          {item.quantity} × {formatInr(item.price)}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold text-neutral-900">
                        {formatInr(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Authoritative Totals Breakdown */}
              <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>{formatInr(order.subtotal)}</span>
                </div>
                {order.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Discount
                      {order.couponCode ? ` (${order.couponCode})` : ""}
                    </span>
                    <span>-{formatInr(order.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery Charges</span>
                  <span>
                    {order.deliveryCharges === 0
                      ? "FREE"
                      : formatInr(order.deliveryCharges)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Taxes (GST 18%)</span>
                  <span>{formatInr(order.taxes)}</span>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-2 text-sm font-extrabold text-neutral-900">
                  <span>Total</span>
                  <span>{formatInr(order.total)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {outcome !== "success" && (
              <>
                <Link
                  href="/checkout"
                  className="rounded-md bg-[#1773B0] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#136094]"
                >
                  Retry Payment at Checkout
                </Link>
                {orderId && (
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isOrderRefreshing}
                    className="inline-flex items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`size-3.5 ${
                        isOrderRefreshing ? "animate-spin" : ""
                      }`}
                    />
                    {isOrderRefreshing ? "Checking..." : "Refresh Status"}
                  </button>
                )}
              </>
            )}

            {outcome === "success" && order && (
              <Link
                href={`/orders/${encodeURIComponent(order._id)}`}
                className="rounded-md bg-[#1773B0] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#136094]"
              >
                Track Order Status
              </Link>
            )}

            <Link
              href="/shop"
              className={
                outcome === "success" && !order
                  ? "rounded-md bg-[#1773B0] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#136094]"
                  : "rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              }
            >
              Continue Shopping
            </Link>
            <Link
              href="/orders"
              className="rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              View My Orders
            </Link>
            <Link
              href="/account"
              className="rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              View Account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
