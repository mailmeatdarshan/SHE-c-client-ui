"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";
import { AddAddressModal } from "@/components/checkout/AddAddressModal";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { useCart } from "@/context/cart-context";
import { FEATURED_PRODUCTS } from "@/data/catalog";
import {
  createOrder,
  verifyCoupon,
  verifyOrderPayment,
  type CreatedOrder,
  type OrderCustomer,
} from "@/lib/order-api";
import { calculateOrderSummary } from "@/lib/order-summary";
import { loadRazorpayCheckoutScript } from "@/lib/razorpay";
import { useLogoutMutation } from "@/lib/store/services/authApi";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import type { ProductItem } from "@/types/store";

const INDIAN_STATES = [
  "Rajasthan",
  "Maharashtra",
  "Gujarat",
  "Delhi",
  "Karnataka",
  "Tamil Nadu",
  "Uttar Pradesh",
  "Haryana",
  "Punjab",
  "West Bengal",
];

const US_STATES = [
  "California",
  "Texas",
  "New York",
  "Florida",
  "Illinois",
  "Washington",
];

type PaymentMethodId =
  | "card"
  | "shop_pay"
  | "apple_pay"
  | "paypal"
  | "afterpay"
  | "cod";

type CheckoutPaymentStage =
  | "idle"
  | "creating_order"
  | "opening_gateway"
  | "awaiting_payment"
  | "verifying_payment";

const PAYMENT_STAGE_UI: Record<
  Exclude<CheckoutPaymentStage, "idle">,
  { buttonLabel: string; overlayTitle: string; overlaySubtitle: string }
> = {
  creating_order: {
    buttonLabel: "Creating your order...",
    overlayTitle: "Preparing your order",
    overlaySubtitle: "Securing order totals and payment session...",
  },
  opening_gateway: {
    buttonLabel: "Opening Razorpay...",
    overlayTitle: "Launching Razorpay Checkout",
    overlaySubtitle: "Please wait a moment while the secure modal opens...",
  },
  awaiting_payment: {
    buttonLabel: "Waiting for Razorpay...",
    overlayTitle: "Complete payment in Razorpay",
    overlaySubtitle: "Finish your payment in the Razorpay popup window.",
  },
  verifying_payment: {
    buttonLabel: "Verifying payment...",
    overlayTitle: "Confirming your payment",
    overlaySubtitle: "Verifying Razorpay signature and updating your order...",
  },
};

export interface CustomerFormProps {
  customer: OrderCustomer;
  userRole: string;
  loginRedirectUrl: string;
}

export function CustomerForm({
  customer,
  userRole,
  loginRedirectUrl,
}: CustomerFormProps) {
  const router = useRouter();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const {
    items,
    subtotal,
    discountAmount,
    addToCart,
    clearCart,
    openCart,
  } = useCart();

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 20 });
  const catalogProducts = rtkProductsData?.items ?? FEATURED_PRODUCTS;

  const defaultAddressIdx = customer.addresses.findIndex(
    (entry) => entry.isDefault
  );
  const initialSelectedAddress: number | "custom" =
    customer.addresses.length > 0
      ? defaultAddressIdx >= 0
        ? defaultAddressIdx
        : 0
      : "custom";

  const [email, setEmail] = useState(customer.email);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [country, setCountry] = useState("India");
  const [firstName, setFirstName] = useState(customer.firstName);
  const [lastName, setLastName] = useState(customer.lastName);
  const [selectedAddressOption, setSelectedAddressOption] = useState<
    number | "custom"
  >(initialSelectedAddress);
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [regionState, setRegionState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");

  // Shipping & Discount
  const [shippingOption, setShippingOption] = useState<"standard" | "express">(
    "standard"
  );
  const [discountCodeInput, setDiscountCodeInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoDiscountPercent, setPromoDiscountPercent] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [promoFeedbackTone, setPromoFeedbackTone] = useState<"success" | "error">(
    "success"
  );

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("card");
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [saveInfoOptOut, setSaveInfoOptOut] = useState(false);

  // Upsells state
  const [expandedUpsells, setExpandedUpsells] = useState<
    Record<string, boolean>
  >({});
  const [upsellVariantMap, setUpsellVariantMap] = useState<
    Record<string, string>
  >({});

  // Order submission & Razorpay checkout state
  const [placedOrder, setPlacedOrder] = useState<CreatedOrder | null>(null);
  const [orderFormError, setOrderFormError] = useState<string | null>(null);
  const [paymentStage, setPaymentStage] =
    useState<CheckoutPaymentStage>("idle");
  const gatewayOverlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const idempotencyRef = useRef<{ signature: string; key: string } | null>(
    null
  );

  const clearGatewayOverlayTimer = () => {
    if (gatewayOverlayTimerRef.current) {
      clearTimeout(gatewayOverlayTimerRef.current);
      gatewayOverlayTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (paymentMethod !== "cod") {
      void loadRazorpayCheckoutScript();
    }
  }, [paymentMethod]);

  useEffect(() => clearGatewayOverlayTimer, []);

  const { mutateAsync: submitOrder, isPending: isPlacingOrder } = useMutation({
    mutationFn: ({
      payload,
      idempotencyKey,
    }: {
      payload: Parameters<typeof createOrder>[0];
      idempotencyKey: string;
    }) => createOrder(payload, idempotencyKey),
  });

  const { mutateAsync: validateCouponCode, isPending: isApplyingPromo } =
    useMutation({
      mutationFn: verifyCoupon,
    });

  const selectedSavedAddress =
    selectedAddressOption !== "custom"
      ? customer.addresses[selectedAddressOption] ?? null
      : null;

  const hasAddress = selectedSavedAddress
    ? Boolean(selectedSavedAddress.text.trim())
    : Boolean(address.trim() && city.trim() && postalCode.trim());

  const orderSummary = useMemo(
    () =>
      calculateOrderSummary({
        subtotal,
        bulkDiscount: discountAmount,
        couponDiscountPercent: promoDiscountPercent,
        hasAddress,
        shippingMethod: shippingOption,
      }),
    [discountAmount, hasAddress, promoDiscountPercent, shippingOption, subtotal]
  );

  const upsellProducts = useMemo(() => {
    const cartIds = new Set(items.map((entry) => entry.product.id));
    return catalogProducts.filter((p) => !cartIds.has(p.id)).slice(0, 2);
  }, [catalogProducts, items]);

  const handleApplyPromo = async () => {
    const code = discountCodeInput.trim().toUpperCase();
    if (!code || isApplyingPromo) return;

    try {
      const coupon = await validateCouponCode(code);
      setAppliedPromoCode(coupon.code);
      setPromoDiscountPercent(coupon.discount);
      setPromoFeedbackTone("success");
      setPromoFeedback(`${coupon.code} applied (${coupon.discount}% off)`);
    } catch (err) {
      setAppliedPromoCode(null);
      setPromoDiscountPercent(0);
      setPromoFeedbackTone("error");
      setPromoFeedback(
        err instanceof Error ? err.message : "Invalid or expired coupon code"
      );
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromoCode(null);
    setPromoDiscountPercent(0);
    setDiscountCodeInput("");
    setPromoFeedback(null);
  };

  const handleAddUpsell = (product: ProductItem) => {
    const selectedLabel = upsellVariantMap[product.id];
    const matchedOpt = product.priceOptions?.find(
      (opt) => opt.label === selectedLabel
    );
    const itemToAdd: ProductItem = matchedOpt
      ? { ...product, price: matchedOpt.price, packSize: matchedOpt.label }
      : product;
    addToCart(itemToAdd, 1);
  };

  const resolvedDeliveryAddress = selectedSavedAddress
    ? selectedSavedAddress.text.trim()
    : [
        address.trim(),
        apartment.trim(),
        city.trim(),
        regionState.trim(),
        postalCode.trim(),
        country,
      ]
        .filter(Boolean)
        .join(", ");

  const handlePayNow = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (items.length === 0 || isPlacingOrder || paymentStage !== "idle") return;

    if (!resolvedDeliveryAddress) {
      setOrderFormError("Please select or enter a delivery address.");
      return;
    }

    setOrderFormError(null);
    setPaymentStage("creating_order");
    const payload = {
      customerId: customer._id,
      address: resolvedDeliveryAddress,
      paymentMode: paymentMethod,
      shippingMethod: shippingOption,
      couponCode: appliedPromoCode ?? undefined,
      discountTotal: orderSummary.totalDiscount,
      taxes: orderSummary.taxAmount,
      cart: items.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        packSize: product.packSize,
        image: product.image,
        price: product.price,
        quantity,
      })),
    };

    const payloadSignature = JSON.stringify(payload);
    if (
      !idempotencyRef.current ||
      idempotencyRef.current.signature !== payloadSignature
    ) {
      idempotencyRef.current = {
        signature: payloadSignature,
        key: crypto.randomUUID(),
      };
    }

    // Preload Razorpay script concurrently with backend order creation to eliminate delay
    const scriptPromise =
      paymentMethod !== "cod"
        ? loadRazorpayCheckoutScript()
        : Promise.resolve(false);

    try {
      const { order, paymentSession } = await submitOrder({
        payload,
        idempotencyKey: idempotencyRef.current.key,
      });

      if (paymentMethod === "cod" || !paymentSession) {
        idempotencyRef.current = null;
        setPaymentStage("idle");
        setPlacedOrder(order);
        clearCart();
        return;
      }

      if (!paymentSession.keyId || !paymentSession.id) {
        setPaymentStage("idle");
        setOrderFormError(
          "Payment gateway configuration is incomplete. Please contact support."
        );
        return;
      }

      setPaymentStage("opening_gateway");
      const sdkLoaded = await scriptPromise;
      if (!sdkLoaded || !window.Razorpay) {
        setPaymentStage("idle");
        setOrderFormError(
          "Unable to load Razorpay Checkout. Check your internet connection and try again."
        );
        return;
      }

      const fullName = `${firstName} ${lastName}`.trim();
      const amountInPaise =
        paymentSession.amount ?? Math.round(order.total * 100);

      const rzp = new window.Razorpay({
        key: paymentSession.keyId,
        amount: amountInPaise,
        currency: paymentSession.currency ?? "INR",
        name: "Shri Hari Enterprises",
        description: `Order ${order._id}`,
        order_id: paymentSession.id,
        prefill: {
          name: fullName || undefined,
          email: email || undefined,
          contact: phone.trim() || undefined,
        },
        notes: {
          orderId: order._id,
        },
        theme: {
          color: "#1773B0",
        },
        modal: {
          ondismiss: () => {
            clearGatewayOverlayTimer();
            setPaymentStage("idle");
            setOrderFormError(
              "Payment popup was closed before completion. Click Pay now to retry."
            );
          },
        },
        handler: async (response) => {
          clearGatewayOverlayTimer();
          setPaymentStage("verifying_payment");
          try {
            const verifiedOrder = await verifyOrderPayment({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            idempotencyRef.current = null;
            setPlacedOrder(verifiedOrder);
            clearCart();
          } catch (verifyErr) {
            setOrderFormError(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Please contact support with your payment reference."
            );
          } finally {
            setPaymentStage("idle");
          }
        },
      });

      rzp.on("payment.failed", (failure) => {
        clearGatewayOverlayTimer();
        setPaymentStage("idle");
        setOrderFormError(
          failure.error?.description ??
            "Payment failed in Razorpay Checkout. Please try again."
        );
      });

      rzp.open();
      clearGatewayOverlayTimer();
      gatewayOverlayTimerRef.current = setTimeout(() => {
        setPaymentStage((curr) =>
          curr === "opening_gateway" ? "awaiting_payment" : curr
        );
      }, 350);
    } catch (err) {
      clearGatewayOverlayTimer();
      setPaymentStage("idle");
      setOrderFormError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again."
      );
    }
  };

  const handleCheckoutLogout = async () => {
    if (isLoggingOut) return;
    try {
      await logout().unwrap();
    } catch {
    } finally {
      router.replace(loginRedirectUrl);
      router.refresh();
    }
  };

  const availableStates =
    country === "United States" ? US_STATES : INDIAN_STATES;

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-white text-neutral-900">
        <header className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              className="text-xl font-extrabold tracking-tight text-neutral-950"
            >
              Shri Hari Enterprises
            </Link>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#1773B0] hover:underline"
            >
              Continue shopping
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-[#159D63]">
            <CheckCircle2 className="size-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-neutral-900">
            Order confirmed, {firstName}!
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Order ID{" "}
            <strong className="font-mono text-neutral-900">
              {placedOrder._id}
            </strong>{" "}
            ({placedOrder.orderStatus}) · Total{" "}
            <strong>₹{placedOrder.total.toLocaleString("en-IN")}</strong> · sent
            to <strong>{email}</strong>.
          </p>
          <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left text-xs text-neutral-700 space-y-1.5">
            <p>
              <strong>Deliver to:</strong> {firstName} {lastName}
              {company ? `, ${company}` : ""}
            </p>
            <p>{placedOrder.address}</p>
            <p>
              <strong>Payment status:</strong> {placedOrder.paymentStatus}
              {placedOrder.paymentTransactionId
                ? ` · Ref: ${placedOrder.paymentTransactionId}`
                : ""}
            </p>
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="rounded-md bg-[#1773B0] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#136094]"
            >
              Return to Catalog
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Top Minimal Checkout Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-neutral-950"
          >
            Shri Hari Enterprises
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label="View bag"
            className="text-[#1773B0] transition-opacity hover:opacity-80"
          >
            <ShoppingBag className="size-5" />
          </button>
        </div>
      </header>

      {/* Two-Column Checkout Grid */}
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Form */}
        <div className="px-4 py-8 sm:px-6 lg:col-span-7 lg:py-10 lg:pr-12">
          {/* Express checkout */}
          <div className="text-center">
            <p className="text-xs text-neutral-500">Express checkout</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod("shop_pay")}
                className="flex h-11 items-center justify-center rounded-md bg-[#5A31F4] text-sm font-extrabold tracking-tight text-white transition-opacity hover:opacity-90"
              >
                shop
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("paypal")}
                className="flex h-11 items-center justify-center rounded-md bg-[#FFC439] text-sm font-extrabold italic text-[#003087] transition-opacity hover:opacity-90"
              >
                PayPal
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("apple_pay")}
                className="flex h-11 items-center justify-center gap-1 rounded-md bg-black text-sm font-semibold text-white transition-opacity hover:opacity-85"
              >
                <span className="font-bold text-[#4285F4]">G</span>
                <span>Pay</span>
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-neutral-200" />
              <span className="text-[11px] font-medium uppercase text-neutral-500">
                OR
              </span>
              <div className="h-px flex-1 bg-neutral-200" />
            </div>
          </div>

          <form onSubmit={handlePayNow} className="space-y-7">
            {/* Contact Section */}
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-neutral-900">Contact</h2>
                <div className="flex items-center gap-3 text-xs">
                  <Link
                    href="/account"
                    className="font-medium text-[#1773B0] underline underline-offset-2 hover:text-[#136094]"
                  >
                    {customer.firstName} ({userRole})
                  </Link>
                  <button
                    type="button"
                    onClick={handleCheckoutLogout}
                    disabled={isLoggingOut}
                    className="font-medium text-neutral-500 underline underline-offset-2 hover:text-neutral-900 disabled:opacity-50"
                  >
                    {isLoggingOut ? "Signing out..." : "Log out"}
                  </button>
                </div>
              </div>

              <div className="relative mt-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email"
                  className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 pr-9 text-sm text-neutral-900 outline-none transition-colors focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                />
                <span
                  title="Order receipt and GST invoice will be sent here"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                >
                  <HelpCircle className="size-4" />
                </span>
              </div>

              <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700 select-none">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="size-4 rounded border-neutral-300 accent-[#1773B0]"
                />
                <span>Email me with news and offers</span>
              </label>
            </section>

            {/* Delivery Section */}
            <section>
              <h2 className="text-lg font-bold text-neutral-900">Delivery</h2>

              <div className="mt-3 space-y-3">
                {/* Country/Region */}
                <div className="relative">
                  <label className="pointer-events-none absolute left-3.5 top-1.5 text-[10px] text-neutral-500">
                    Country/Region
                  </label>
                  <select
                    aria-label="Country or Region"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setRegionState("");
                    }}
                    className="h-12 w-full appearance-none rounded-md border border-neutral-300 bg-white px-3.5 pt-4 pb-1 pr-9 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                  >
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                </div>

                {/* First & Last Name */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    aria-label="First name"
                    className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                  />
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    aria-label="Last name"
                    className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                  />
                </div>

                {/* Company */}
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company (optional)"
                  aria-label="Company (optional)"
                  className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                />

                {/* Saved Addresses from order-service */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-700">
                      Saved addresses ({customer.addresses.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddAddressOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1773B0] transition-colors hover:text-[#136094] hover:underline"
                    >
                      <Plus className="size-3.5" />
                      <span>Add New Address</span>
                    </button>
                  </div>

                  {customer.addresses.length === 0 ? (
                    <div className="rounded-md border border-dashed border-neutral-300 bg-neutral-50 px-3.5 py-3 text-xs text-neutral-600">
                      No saved addresses on your profile yet. Enter a delivery
                      address below.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {customer.addresses.map((addr, idx) => {
                        const isSelected = selectedAddressOption === idx;
                        return (
                          <label
                            key={`${idx}-${addr.text}`}
                            className={`flex cursor-pointer items-start justify-between gap-3 rounded-md border p-3.5 text-xs transition-colors ${
                              isSelected
                                ? "border-[#1773B0] bg-[#F4F8FC]"
                                : "border-neutral-300 bg-white hover:bg-neutral-50"
                            }`}
                          >
                            <span className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="savedAddress"
                                checked={isSelected}
                                onChange={() => setSelectedAddressOption(idx)}
                                className="mt-0.5 accent-[#1773B0]"
                              />
                              <span className="flex items-start gap-1.5 text-neutral-900">
                                <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#1773B0]" />
                                <span className="font-medium leading-relaxed">
                                  {addr.text}
                                </span>
                              </span>
                            </span>
                            {addr.isDefault && (
                              <span className="shrink-0 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#159D63]">
                                Default
                              </span>
                            )}
                          </label>
                        );
                      })}

                      <label
                        className={`flex cursor-pointer items-center gap-2.5 rounded-md border p-3 text-xs transition-colors ${
                          selectedAddressOption === "custom"
                            ? "border-[#1773B0] bg-[#F4F8FC]"
                            : "border-neutral-300 bg-white hover:bg-neutral-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={selectedAddressOption === "custom"}
                          onChange={() => setSelectedAddressOption("custom")}
                          className="accent-[#1773B0]"
                        />
                        <span className="font-medium text-neutral-800">
                          Deliver to a different address
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                {selectedAddressOption === "custom" && (
                  <>
                    {/* Address */}
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Address"
                        aria-label="Address"
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 pr-9 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                      />
                      <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                    </div>

                    {/* Apartment */}
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      placeholder="Apartment, suite, etc. (optional)"
                      aria-label="Apartment, suite, etc. (optional)"
                      className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                    />

                    {/* City / State / PIN */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        aria-label="City"
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                      />

                      <div className="relative">
                        <select
                          required
                          aria-label="State"
                          value={regionState}
                          onChange={(e) => setRegionState(e.target.value)}
                          className={`h-11 w-full appearance-none rounded-md border border-neutral-300 bg-white px-3.5 pr-8 text-sm outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0] ${
                            regionState ? "text-neutral-900" : "text-neutral-500"
                          }`}
                        >
                          <option value="" disabled>
                            State
                          </option>
                          {availableStates.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="text-neutral-900"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                      </div>

                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder={
                          country === "India" ? "PIN code" : "ZIP code"
                        }
                        aria-label={
                          country === "India" ? "PIN code" : "ZIP code"
                        }
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                      />
                    </div>
                  </>
                )}

                {/* Phone */}
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    aria-label="Phone (optional)"
                    className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 pr-9 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                  />
                  <span
                    title="In case our dispatch team needs to contact you about delivery"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  >
                    <HelpCircle className="size-4" />
                  </span>
                </div>
              </div>
            </section>

            {/* Shipping method */}
            <section>
              <h2 className="text-sm font-bold text-neutral-900">
                Shipping method
              </h2>
              {!hasAddress ? (
                <div className="mt-2.5 rounded-md bg-[#F5F5F5] px-4 py-4 text-center text-xs text-neutral-500">
                  Enter your shipping address to view available shipping methods.
                </div>
              ) : (
                <div className="mt-2.5 space-y-2">
                  <label
                    className={`flex cursor-pointer items-center justify-between rounded-md border p-3.5 text-xs ${
                      shippingOption === "standard"
                        ? "border-[#1773B0] bg-[#F4F8FC]"
                        : "border-neutral-300 bg-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingOption === "standard"}
                        onChange={() => setShippingOption("standard")}
                        className="accent-[#1773B0]"
                      />
                      <span className="font-medium text-neutral-900">
                        Standard Trade Dispatch (3&ndash;5 business days)
                      </span>
                    </span>
                    <span className="font-bold text-neutral-900">
                      {orderSummary.isFreeStandardShipping ? "FREE" : "₹250"}
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center justify-between rounded-md border p-3.5 text-xs ${
                      shippingOption === "express"
                        ? "border-[#1773B0] bg-[#F4F8FC]"
                        : "border-neutral-300 bg-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingOption === "express"}
                        onChange={() => setShippingOption("express")}
                        className="accent-[#1773B0]"
                      />
                      <span className="font-medium text-neutral-900">
                        Express Industrial Freight (1&ndash;2 business days)
                      </span>
                    </span>
                    <span className="font-bold text-neutral-900">₹499</span>
                  </label>
                </div>
              )}
            </section>

            {/* Payment Section */}
            <section>
              <h2 className="text-lg font-bold text-neutral-900">Payment</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                All transactions are secure and encrypted.
              </p>

              <div className="mt-3 overflow-hidden rounded-md border border-neutral-300">
                {/* Credit card option */}
                <div
                  className={
                    paymentMethod === "card"
                      ? "border-b border-neutral-200 bg-[#F4F8FC]"
                      : "border-b border-neutral-200 bg-white"
                  }
                >
                  <label className="flex cursor-pointer items-center justify-between px-4 py-3.5">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "card"}
                        onChange={() => setPaymentMethod("card")}
                        className="size-4 accent-[#1773B0]"
                      />
                      <span className="text-sm font-medium text-neutral-900">
                        Credit card
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-[#1A1F71]">
                        VISA
                      </span>
                      <span className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#EB001B]">
                        MC
                      </span>
                      <span className="rounded bg-[#006FCF] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        AMEX
                      </span>
                      <span className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-600">
                        +5
                      </span>
                    </span>
                  </label>

                  {paymentMethod === "card" && (
                    <div className="space-y-3 border-t border-neutral-200 bg-[#F9FAFB] px-4 py-4">
                      <div className="flex items-start gap-2.5 rounded-md border border-neutral-200 bg-white p-3 text-xs text-neutral-700">
                        <Lock className="mt-0.5 size-4 shrink-0 text-[#1773B0]" />
                        <div>
                          <p className="font-semibold text-neutral-900">
                            Razorpay Standard Checkout
                          </p>
                          <p className="mt-0.5 text-neutral-500">
                            After clicking &ldquo;Pay now&rdquo;, a secure
                            Razorpay modal will open for Cards (Visa,
                            Mastercard, Amex, RuPay), UPI, NetBanking, and
                            Wallets. Card details are never stored on our
                            servers.
                          </p>
                        </div>
                      </div>

                      <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-neutral-700 select-none">
                        <input
                          type="checkbox"
                          checked={sameAsShipping}
                          onChange={(e) => setSameAsShipping(e.target.checked)}
                          className="size-4 rounded border-neutral-300 accent-[#1773B0]"
                        />
                        <span>Use shipping address as billing address</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Secondary payment options */}
                {[
                  {
                    id: "shop_pay" as const,
                    label: "Shop Pay · Pay in full or in installments",
                    badge: (
                      <span className="text-xs font-extrabold text-[#5A31F4]">
                        shop
                      </span>
                    ),
                  },
                  {
                    id: "apple_pay" as const,
                    label: "UPI / Instant Pay",
                    badge: (
                      <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-bold text-neutral-900">
                        UPI
                      </span>
                    ),
                  },
                  {
                    id: "paypal" as const,
                    label: "PayPal",
                    badge: (
                      <span className="text-xs font-extrabold italic text-[#003087]">
                        PayPal
                      </span>
                    ),
                  },
                  {
                    id: "afterpay" as const,
                    label: "NetBanking / NEFT",
                    badge: (
                      <span className="rounded bg-[#B2FCE4] px-2 py-0.5 text-[10px] font-bold text-neutral-900">
                        BANK
                      </span>
                    ),
                  },
                  {
                    id: "cod" as const,
                    label: "Trade Credit / Pay on Delivery",
                    badge: (
                      <span className="rounded bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        COD
                      </span>
                    ),
                  },
                ].map((opt, idx, arr) => (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center justify-between bg-white px-4 py-3.5 text-sm ${
                      idx < arr.length - 1 ? "border-b border-neutral-200" : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="size-4 accent-[#1773B0]"
                      />
                      <span className="text-neutral-800">{opt.label}</span>
                    </span>
                    {opt.badge}
                  </label>
                ))}
              </div>
            </section>

            {/* Save my information row + Pay now CTA */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-neutral-900">
                    Save my information for a faster checkout
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    By paying, you agree to Shri Hari Enterprises&apos; Terms
                    and Privacy Policy.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSaveInfoOptOut((prev) => !prev)}
                  className="shrink-0 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1773B0] hover:bg-neutral-100"
                >
                  {saveInfoOptOut ? "Saved" : "Not now"}
                </button>
              </div>

              {orderFormError && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{orderFormError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={
                  items.length === 0 || isPlacingOrder || paymentStage !== "idle"
                }
                aria-busy={isPlacingOrder || paymentStage !== "idle"}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1773B0] py-4 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#136094] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentStage !== "idle" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>{PAYMENT_STAGE_UI[paymentStage].buttonLabel}</span>
                  </>
                ) : isPlacingOrder ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>{PAYMENT_STAGE_UI.creating_order.buttonLabel}</span>
                  </>
                ) : items.length === 0 ? (
                  <span>Your cart is empty</span>
                ) : (
                  <span>Pay now</span>
                )}
              </button>
            </section>
          </form>
        </div>

        {/* RIGHT COLUMN: Order Summary & Upsells */}
        <OrderSummary
          items={items}
          summary={orderSummary}
          hasAddress={hasAddress}
          discountCodeInput={discountCodeInput}
          onDiscountCodeChange={setDiscountCodeInput}
          onApplyPromo={handleApplyPromo}
          onRemovePromo={handleRemovePromo}
          isApplyingPromo={isApplyingPromo}
          appliedPromoCode={appliedPromoCode}
          promoFeedback={promoFeedback}
          promoFeedbackTone={promoFeedbackTone}
          upsellProducts={upsellProducts}
          expandedUpsells={expandedUpsells}
          onToggleUpsellDescription={(productId) =>
            setExpandedUpsells((prev) => ({
              ...prev,
              [productId]: !prev[productId],
            }))
          }
          upsellVariantMap={upsellVariantMap}
          onChangeUpsellVariant={(productId, variantLabel) =>
            setUpsellVariantMap((prev) => ({
              ...prev,
              [productId]: variantLabel,
            }))
          }
          onAddUpsell={handleAddUpsell}
        />
      </div>

      {(paymentStage === "creating_order" ||
        paymentStage === "opening_gateway" ||
        paymentStage === "verifying_payment") && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 px-4 backdrop-blur-xs"
        >
          <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-lg">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#EAF4FB] text-[#1773B0]">
              <Loader2 className="size-6 animate-spin" />
            </div>
            <p className="mt-4 text-sm font-bold text-neutral-900">
              {PAYMENT_STAGE_UI[paymentStage].overlayTitle}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {PAYMENT_STAGE_UI[paymentStage].overlaySubtitle}
            </p>
          </div>
        </div>
      )}

      <AddAddressModal
        isOpen={isAddAddressOpen}
        customerId={customer._id}
        onClose={() => setIsAddAddressOpen(false)}
        onAddressAdded={(updatedCustomer) => {
          if (updatedCustomer.addresses.length > 0) {
            setSelectedAddressOption(updatedCustomer.addresses.length - 1);
          }
        }}
      />
    </div>
  );
}
