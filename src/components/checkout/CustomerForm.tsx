"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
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
  Star,
} from "lucide-react";
import { AddAddressModal } from "@/components/checkout/AddAddressModal";
import { useCart } from "@/context/cart-context";
import { FEATURED_PRODUCTS } from "@/data/catalog";
import {
  createOrder,
  type CreatedOrder,
  type OrderCustomer,
} from "@/lib/order-api";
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
    finalTotal,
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

  // Contact & Delivery state initialized directly from order-service customer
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
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("card");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [securityCode, setSecurityCode] = useState("");
  const [nameOnCard, setNameOnCard] = useState(
    `${customer.firstName} ${customer.lastName}`.trim()
  );
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [saveInfoOptOut, setSaveInfoOptOut] = useState(false);

  // Upsells state
  const [expandedUpsells, setExpandedUpsells] = useState<
    Record<string, boolean>
  >({});
  const [upsellVariantMap, setUpsellVariantMap] = useState<
    Record<string, string>
  >({});

  // Order submission state
  const [placedOrder, setPlacedOrder] = useState<CreatedOrder | null>(null);
  const [orderFormError, setOrderFormError] = useState<string | null>(null);

  const { mutateAsync: submitOrder, isPending: isPlacingOrder } = useMutation({
    mutationFn: createOrder,
  });

  const selectedSavedAddress =
    selectedAddressOption !== "custom"
      ? customer.addresses[selectedAddressOption] ?? null
      : null;

  const hasAddress = selectedSavedAddress
    ? Boolean(selectedSavedAddress.text.trim())
    : Boolean(address.trim() && city.trim() && postalCode.trim());

  const shippingCost = useMemo(() => {
    if (!hasAddress) return 0;
    if (shippingOption === "express") return 499;
    return finalTotal >= 5000 ? 0 : 250;
  }, [finalTotal, hasAddress, shippingOption]);

  const promoDiscount = useMemo(() => {
    if (!appliedPromoCode) return 0;
    if (appliedPromoCode === "SHE10") return Math.round(finalTotal * 0.1);
    if (appliedPromoCode === "BULK15") return Math.round(finalTotal * 0.15);
    return 0;
  }, [appliedPromoCode, finalTotal]);

  const grandTotal = Math.max(0, finalTotal - promoDiscount + shippingCost);

  const upsellProducts = useMemo(() => {
    const cartIds = new Set(items.map((entry) => entry.product.id));
    return catalogProducts.filter((p) => !cartIds.has(p.id)).slice(0, 2);
  }, [catalogProducts, items]);

  const handleApplyPromo = () => {
    const code = discountCodeInput.trim().toUpperCase();
    if (!code) return;
    if (code === "SHE10" || code === "BULK15") {
      setAppliedPromoCode(code);
      setPromoFeedback(
        code === "SHE10" ? "10% trade code applied" : "15% bulk code applied"
      );
    } else {
      setAppliedPromoCode(null);
      setPromoFeedback("Try code SHE10 or BULK15");
    }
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
    if (items.length === 0 || isPlacingOrder) return;

    if (!resolvedDeliveryAddress) {
      setOrderFormError("Please select or enter a delivery address.");
      return;
    }

    setOrderFormError(null);
    try {
      const order = await submitOrder({
        customerId: customer._id,
        address: resolvedDeliveryAddress,
        paymentMode: paymentMethod,
        shippingMethod: shippingOption,
        couponCode: appliedPromoCode ?? undefined,
        discountTotal: discountAmount + promoDiscount,
        cart: items.map(({ product, quantity }) => ({
          productId: product.id,
          name: product.name,
          packSize: product.packSize,
          image: product.image,
          price: product.price,
          quantity,
        })),
      });
      setPlacedOrder(order);
      clearCart();
    } catch (err) {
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
      // Auth state clears even if session already expired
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
                      {finalTotal >= 5000 ? "FREE" : "₹250"}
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
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="Card number"
                          aria-label="Card number"
                          className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 pr-9 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                        />
                        <Lock className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          placeholder="Expiration date (MM / YY)"
                          aria-label="Expiration date (MM / YY)"
                          className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                        />
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={securityCode}
                            onChange={(e) => setSecurityCode(e.target.value)}
                            placeholder="Security code"
                            aria-label="Security code"
                            className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 pr-9 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                          />
                          <HelpCircle className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                        </div>
                      </div>

                      <input
                        type="text"
                        required
                        value={nameOnCard}
                        onChange={(e) => setNameOnCard(e.target.value)}
                        placeholder="Name on card"
                        aria-label="Name on card"
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0]"
                      />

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
                disabled={items.length === 0 || isPlacingOrder}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1773B0] py-4 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#136094] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPlacingOrder ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Processing order...</span>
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
        <aside className="border-t border-neutral-200 bg-[#F5F5F5] px-4 py-8 sm:px-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:py-10 lg:pl-10">
          <div className="lg:sticky lg:top-6 space-y-6">
            {/* Cart Items */}
            {items.length === 0 ? (
              <div className="rounded-lg border border-neutral-200 bg-white p-5 text-center text-xs text-neutral-600">
                <p className="font-semibold text-neutral-900">
                  Your cart is empty
                </p>
                <p className="mt-1">
                  Add a coating below or browse our catalog.
                </p>
                <Link
                  href="/shop"
                  className="mt-3 inline-block font-semibold text-[#1773B0] underline"
                >
                  Browse Shop
                </Link>
              </div>
            ) : (
              <ul className="space-y-4">
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative size-16 shrink-0 rounded-lg border border-neutral-200 bg-white">
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          unoptimized={product.image.startsWith("http")}
                          className="rounded-lg object-contain p-1.5"
                        />
                        <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-neutral-600 text-[11px] font-bold text-white">
                          {quantity}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {product.packSize} · {product.category}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-neutral-900">
                      ₹{(product.price * quantity).toLocaleString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Discount Code */}
            <div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleApplyPromo();
                }}
                className="flex gap-2.5"
              >
                <input
                  type="text"
                  value={discountCodeInput}
                  onChange={(e) => setDiscountCodeInput(e.target.value)}
                  placeholder="Discount code or gift card"
                  aria-label="Discount code or gift card"
                  className="h-11 flex-1 rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0]"
                />
                <button
                  type="submit"
                  disabled={!discountCodeInput.trim()}
                  className="rounded-md border border-neutral-300 bg-[#EDEDED] px-4 text-xs font-semibold text-neutral-600 transition-colors enabled:hover:bg-neutral-200 enabled:text-neutral-900 disabled:opacity-60"
                >
                  Apply
                </button>
              </form>
              {promoFeedback && (
                <p className="mt-1.5 text-xs font-medium text-[#159D63]">
                  {promoFeedback}
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
              <div className="flex justify-between text-neutral-700">
                <span>Subtotal</span>
                <span className="font-medium text-neutral-900">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-xs text-[#159D63]">
                  <span>Bulk Trade Savings</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}

              {promoDiscount > 0 && (
                <div className="flex justify-between text-xs text-[#159D63]">
                  <span>Promo ({appliedPromoCode})</span>
                  <span>-₹{promoDiscount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="flex justify-between text-neutral-700">
                <span>Shipping</span>
                <span className="text-xs text-neutral-500">
                  {!hasAddress
                    ? "Enter shipping address"
                    : shippingCost === 0
                      ? "FREE"
                      : `₹${shippingCost.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-neutral-200 pt-3">
                <span className="text-base font-bold text-neutral-950">
                  Total
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-neutral-500">
                    INR
                  </span>
                  <span className="text-xl font-extrabold text-neutral-950">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Add to your order Upsell Cards */}
            {upsellProducts.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-bold text-neutral-900">
                  Add to your order
                </h3>

                <div className="mt-3 space-y-4">
                  {upsellProducts.map((upsell) => {
                    const isExpanded = Boolean(expandedUpsells[upsell.id]);
                    const options =
                      upsell.priceOptions && upsell.priceOptions.length > 0
                        ? upsell.priceOptions
                        : [{ label: upsell.packSize, price: upsell.price }];
                    const activeLabel =
                      upsellVariantMap[upsell.id] ?? options[0].label;
                    const activePrice =
                      options.find((o) => o.label === activeLabel)?.price ??
                      upsell.price;

                    return (
                      <div key={upsell.id} className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                              <Image
                                src={upsell.image}
                                alt={upsell.imageAlt}
                                fill
                                unoptimized={upsell.image.startsWith("http")}
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="text-xs">
                              <p className="font-bold text-neutral-900">
                                {upsell.name}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-neutral-600">
                                <div className="flex items-center text-[#F5C542]">
                                  {Array.from({ length: 5 }).map((_, idx) => (
                                    <Star
                                      key={idx}
                                      className="size-3 fill-[#F5C542] text-[#F5C542]"
                                    />
                                  ))}
                                </div>
                                <span>5.0</span>
                                <span className="font-semibold text-neutral-700">
                                  Best Seller
                                </span>
                              </div>
                              <p className="mt-0.5 font-semibold text-neutral-900">
                                INR ₹{activePrice.toLocaleString("en-IN")}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedUpsells((prev) => ({
                                    ...prev,
                                    [upsell.id]: !isExpanded,
                                  }))
                                }
                                className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-neutral-500 hover:text-neutral-800"
                              >
                                <span>Description</span>
                                <ChevronDown
                                  className={`size-3 transition-transform ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                              {isExpanded && (
                                <p className="mt-1 max-w-[220px] text-[11px] leading-relaxed text-neutral-600">
                                  {upsell.description ||
                                    `${upsell.name} (${upsell.category}) formulated for industrial & architectural surfaces.`}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddUpsell(upsell)}
                            className="shrink-0 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-[#1773B0] transition-colors hover:bg-neutral-50"
                          >
                            Add
                          </button>
                        </div>

                        <div className="relative">
                          <label className="pointer-events-none absolute left-3 top-1 text-[10px] text-neutral-500">
                            Pack / Quantity
                          </label>
                          <select
                            aria-label={`${upsell.name} variant`}
                            value={activeLabel}
                            onChange={(e) =>
                              setUpsellVariantMap((prev) => ({
                                ...prev,
                                [upsell.id]: e.target.value,
                              }))
                            }
                            className="h-11 w-full appearance-none rounded-md border border-neutral-300 bg-white px-3 pt-4 pb-1 pr-8 text-xs font-medium text-neutral-900 outline-none focus:border-[#1773B0]"
                          >
                            {options.map((opt) => (
                              <option key={opt.label} value={opt.label}>
                                {opt.label} — ₹{opt.price.toLocaleString("en-IN")}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-neutral-500" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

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
