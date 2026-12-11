"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Coins,
  LayoutDashboard,
  Loader2,
  MapPin,
  PackageCheck,
  RefreshCw,
} from "lucide-react";
import { LiveOrderStatusStepper } from "@/components/orders/OrderStatusStepper";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import {
  fetchOrderById,
  fetchOrderStatus,
  type OrderStatusSnapshot,
} from "@/lib/order-api";
import {
  extractOrderCustomerInfo,
  formatInr,
  formatOrderDate,
  ORDER_PAYMENT_MODE_LABELS,
  ORDER_SHIPPING_METHOD_LABELS,
  PAYMENT_STATUS_BADGE_CLASSES,
} from "@/lib/order-display";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useGetSelfQuery } from "@/lib/store/services/authApi";

function SingleOrderHeader() {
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
  );
}

export function SingleOrderView() {
  const router = useRouter();
  const params = useParams<{ orderId: string }>();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const orderId = typeof params?.orderId === "string" ? params.orderId : "";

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
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["order-details", orderId, authUser?.id],
    queryFn: () => fetchOrderById(orderId),
    enabled: Boolean(authUser && orderId),
    retry: 1,
  });

  const { data: liveStatusData } = useQuery<OrderStatusSnapshot>({
    queryKey: ["order-status", orderId],
    queryFn: () => fetchOrderStatus(orderId),
    enabled: false,
  });

  const displayedOrderStatus =
    liveStatusData?.orderStatus ?? order?.orderStatus ?? "received";

  if (!isAuthInitialized || isAuthFetching || !authUser || isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-neutral-900">
        <SingleOrderHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
          <Loader2 className="size-7 animate-spin text-[#1773B0]" />
          <p className="text-sm font-semibold text-neutral-800">
            Loading order details...
          </p>
        </main>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-neutral-900">
        <SingleOrderHeader />
        <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="size-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900">
              Unable to load order
            </h1>
            <p className="mt-1 text-xs text-neutral-600">
              {error instanceof Error
                ? error.message
                : "This order could not be found or accessed."}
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
              href="/orders"
              className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Back to My Orders
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const { name: customerName, email: customerEmail } = extractOrderCustomerInfo(
    order,
    authUser
  );
  const paymentBadgeClasses =
    PAYMENT_STATUS_BADGE_CLASSES[order.paymentStatus] ??
    "border-neutral-200 bg-neutral-100 text-neutral-700";

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <SingleOrderHeader />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="size-3.5" />
            Back to My Orders
          </Link>
          {order.createdAt && (
            <span className="text-xs text-neutral-500">
              Placed on {formatOrderDate(order.createdAt)}
            </span>
          )}
        </div>

        {/* Order Tracking Stepper Card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-neutral-900">
                Order Tracking
              </h1>
              <p className="mt-1 text-xs text-neutral-500">
                Track the status of order{" "}
                <span className="font-mono font-semibold text-neutral-800">
                  #{order._id}
                </span>
                .
              </p>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold capitalize text-neutral-800">
              {displayedOrderStatus.replace(/_/g, " ")}
            </span>
          </div>

          <div className="pt-6">
            <LiveOrderStatusStepper
              orderId={order._id}
              initialStatus={order.orderStatus}
            />
          </div>
        </section>

        {/* Two-column Details Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Delivery Address & Customer Card */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-neutral-100 px-5 py-4">
              <MapPin className="size-4 text-[#1773B0]" />
              <h2 className="text-sm font-bold text-neutral-900">
                Delivery Address
              </h2>
            </div>
            <div className="space-y-2.5 px-5 py-5 text-xs text-neutral-600">
              <div>
                <p className="font-bold text-neutral-900">
                  {customerName || "Valued Customer"}
                </p>
                {customerEmail && (
                  <p className="mt-0.5 text-neutral-500">{customerEmail}</p>
                )}
              </div>
              <p className="leading-relaxed text-neutral-700">{order.address}</p>
              <p className="border-t border-neutral-100 pt-2.5 text-[11px] text-neutral-500">
                {ORDER_SHIPPING_METHOD_LABELS[order.shippingMethod]}
              </p>
            </div>
          </section>

          {/* Order Information, Items & Totals Card */}
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <h2 className="text-sm font-bold text-neutral-900">
                Your order information
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${paymentBadgeClasses}`}
              >
                {order.paymentStatus}
              </span>
            </div>

            <div className="space-y-5 px-5 py-5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-neutral-700">
                  <LayoutDashboard className="size-4 shrink-0 text-neutral-500" />
                  <span className="font-medium">Order ID:</span>
                  <span className="truncate font-mono font-semibold text-neutral-900">
                    {order._id}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-neutral-700">
                  <Banknote className="size-4 shrink-0 text-neutral-500" />
                  <span className="font-medium">Payment status:</span>
                  <span className="font-semibold capitalize text-neutral-900">
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-neutral-700 sm:col-span-2">
                  <Coins className="size-4 shrink-0 text-neutral-500" />
                  <span className="font-medium">Payment method:</span>
                  <span className="text-neutral-900">
                    {ORDER_PAYMENT_MODE_LABELS[order.paymentMode]}
                  </span>
                </div>

                {order.paymentTransactionId && (
                  <div className="flex items-center gap-2 text-neutral-700 sm:col-span-2">
                    <span className="font-medium">Transaction Ref:</span>
                    <span className="font-mono text-neutral-900">
                      {order.paymentTransactionId}
                    </span>
                  </div>
                )}
              </div>

              {/* Line items */}
              <div>
                <h3 className="flex items-center gap-2 font-bold text-neutral-900">
                  <PackageCheck className="size-4 text-[#1773B0]" />
                  Items ({order.cart.length})
                </h3>
                <ul className="mt-2.5 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
                  {order.cart.map((item, idx) => (
                    <li
                      key={`${item.productId}-${item.packSize ?? idx}`}
                      className="flex items-center justify-between gap-4 px-4 py-3"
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

              {/* Price breakdown */}
              <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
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

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/payment?orderId=${encodeURIComponent(order._id)}`}
                  className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-50"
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
