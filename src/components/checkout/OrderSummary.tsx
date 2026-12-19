"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { CalculatedOrderSummary } from "@/lib/order-summary";
import type { CartItem, ProductItem } from "@/types/store";

export interface OrderSummaryProps {
  items: CartItem[];
  summary: CalculatedOrderSummary;
  hasAddress: boolean;
  discountCodeInput: string;
  onDiscountCodeChange: (value: string) => void;
  onApplyPromo: () => void;
  onRemovePromo?: () => void;
  isApplyingPromo?: boolean;
  appliedPromoCode: string | null;
  promoFeedback: string | null;
  promoFeedbackTone?: "success" | "error";
  upsellProducts: ProductItem[];
  expandedUpsells: Record<string, boolean>;
  onToggleUpsellDescription: (productId: string) => void;
  upsellVariantMap: Record<string, string>;
  onChangeUpsellVariant: (productId: string, variantLabel: string) => void;
  onAddUpsell: (product: ProductItem) => void;
}

export function OrderSummary({
  items,
  summary,
  hasAddress,
  discountCodeInput,
  onDiscountCodeChange,
  onApplyPromo,
  onRemovePromo,
  isApplyingPromo = false,
  appliedPromoCode,
  promoFeedback,
  promoFeedbackTone = "success",
  upsellProducts,
  expandedUpsells,
  onToggleUpsellDescription,
  upsellVariantMap,
  onChangeUpsellVariant,
  onAddUpsell,
}: OrderSummaryProps) {
  return (
    <aside className="order-1 border-b border-neutral-200 bg-[#F5F5F5] px-4 py-8 sm:px-6 lg:order-2 lg:col-span-5 lg:border-b-0 lg:border-l lg:py-10 lg:pl-10">
      <div className="lg:sticky lg:top-6 space-y-6">
        {/* Cart Items */}
        {items.length === 0 ? (
          <div className="rounded-lg border border-neutral-200 bg-white p-5 text-center text-xs text-neutral-600">
            <p className="font-semibold text-neutral-900">Your cart is empty</p>
            <p className="mt-1">Add a coating below or browse our catalog.</p>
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
                      {product.packSize}
                      {product.selectedColor
                        ? ` · ${product.selectedColor}`
                        : ""}{" "}
                      · {product.category}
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
              onApplyPromo();
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              disabled={isApplyingPromo}
              value={discountCodeInput}
              onChange={(e) => onDiscountCodeChange(e.target.value)}
              placeholder="Discount code or gift card"
              aria-label="Discount code or gift card"
              className="h-11 flex-1 rounded-md border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-[#1773B0] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!discountCodeInput.trim() || isApplyingPromo}
              className="rounded-md border border-neutral-300 bg-[#EDEDED] px-4 text-xs font-semibold text-neutral-600 transition-colors enabled:hover:bg-neutral-200 enabled:text-neutral-900 disabled:opacity-60"
            >
              {isApplyingPromo ? "Applying..." : "Apply"}
            </button>
          </form>
          {promoFeedback && (
            <p
              className={`mt-1.5 text-xs font-medium ${
                promoFeedbackTone === "error"
                  ? "text-red-600"
                  : "text-[#159D63]"
              }`}
            >
              {promoFeedback}
            </p>
          )}
        </div>

        {/* Totals Breakdown */}
        <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
          <div className="flex justify-between text-neutral-700">
            <span>Subtotal</span>
            <span className="font-medium text-neutral-900">
              ₹{summary.subtotal.toLocaleString("en-IN")}
            </span>
          </div>

          {summary.bulkDiscount > 0 && (
            <div className="flex justify-between text-xs text-[#159D63]">
              <span>Bulk Trade Savings</span>
              <span>-₹{summary.bulkDiscount.toLocaleString("en-IN")}</span>
            </div>
          )}

          {summary.couponDiscount > 0 && (
            <div className="flex items-center justify-between text-xs text-[#159D63]">
              <span className="flex items-center gap-2">
                <span>Promo ({appliedPromoCode})</span>
                {onRemovePromo && (
                  <button
                    type="button"
                    onClick={onRemovePromo}
                    className="text-[11px] font-medium text-neutral-500 underline hover:text-neutral-900"
                  >
                    Remove
                  </button>
                )}
              </span>
              <span>-₹{summary.couponDiscount.toLocaleString("en-IN")}</span>
            </div>
          )}

          <div className="flex justify-between text-neutral-700">
            <span>Estimated Taxes (18% GST)</span>
            <span className="font-medium text-neutral-900">
              ₹{summary.taxAmount.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-between text-neutral-700">
            <span>Shipping</span>
            <span className="text-xs text-neutral-500">
              {!hasAddress
                ? "Enter shipping address"
                : summary.shippingCost === 0
                  ? "FREE"
                  : `₹${summary.shippingCost.toLocaleString("en-IN")}`}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-t border-neutral-200 pt-3">
            <span className="text-base font-bold text-neutral-950">Total</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-medium text-neutral-500">INR</span>
              <span className="text-xl font-extrabold text-neutral-950">
                ₹{summary.grandTotal.toLocaleString("en-IN")}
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
                          <div className="mt-0.5 text-[11px] text-neutral-500">
                            <span>
                              {upsell.category} &middot; {upsell.packSize}
                            </span>
                          </div>
                          <p className="mt-0.5 font-semibold text-neutral-900">
                            INR ₹{activePrice.toLocaleString("en-IN")}
                          </p>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => onToggleUpsellDescription(upsell.id)}
                            className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-neutral-500 transition-colors hover:text-neutral-800"
                          >
                            <span>Description</span>
                            <ChevronDown
                              className={`size-3 transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          <div
                            className="she-accordion-content"
                            data-open={String(isExpanded)}
                            aria-hidden={!isExpanded}
                          >
                            <div className="she-accordion-inner">
                              <p className="pt-1 max-w-[220px] text-[11px] leading-relaxed text-neutral-600">
                                {upsell.description ||
                                  `${upsell.name} (${upsell.category}) formulated for industrial & architectural surfaces.`}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddUpsell(upsell)}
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
                          onChangeUpsellVariant(upsell.id, e.target.value)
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
  );
}
