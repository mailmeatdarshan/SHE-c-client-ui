"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/context/cart-context";
import {
  fetchPublicPromos,
  getBestFreeShippingOffer,
  getBestPercentageOffer,
  type PublicPromosResponse,
} from "@/lib/promos-api";

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    discountPercent,
    discountAmount,
    finalTotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [promos, setPromos] = useState<PublicPromosResponse | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    let active = true;
    void fetchPublicPromos().then((data) => {
      if (active) setPromos(data);
    });
    return () => {
      active = false;
    };
  }, [isCartOpen]);

  const bestDiscount = promos ? getBestPercentageOffer(promos.offers) : null;
  const bestFreeShip = promos ? getBestFreeShippingOffer(promos.offers) : null;

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <button
        type="button"
        aria-label="Close cart backdrop"
        onClick={closeCart}
        className="flex-1 cursor-default"
      />
      <aside className="flex h-full w-full max-w-md flex-col bg-white text-neutral-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="size-5" />
            <h2 className="text-lg font-bold">Your Order ({totalItems})</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="size-5" />
          </button>
        </div>

        {(discountPercent > 0 || bestDiscount || bestFreeShip) && (
          <div className="bg-[#BCEFD0]/50 px-6 py-2.5 text-xs font-medium text-neutral-800">
            {discountPercent > 0 ? (
              <span>
                Bulk tier unlocked: <strong>{discountPercent}% OFF</strong>{" "}
                applied to your order!
              </span>
            ) : bestDiscount ? (
              <span>
                Use code <strong>{bestDiscount.code}</strong> at checkout for{" "}
                <strong>{bestDiscount.discount}% OFF</strong>
                {bestFreeShip && bestFreeShip.minOrderValue > 0
                  ? ` · Free shipping on ₹${bestFreeShip.minOrderValue.toLocaleString("en-IN")}+`
                  : ""}
              </span>
            ) : bestFreeShip ? (
              <span>{bestFreeShip.title}</span>
            ) : null}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <ShoppingBag className="size-6" />
              </div>
              <p className="text-base font-semibold text-neutral-900">
                Your cart is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                Explore industrial paints, thinners, pigments, and exterior finishes from Shri Hari Enterprises.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-5 rounded-full bg-[#1C1D1F] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      unoptimized={product.image.startsWith("http")}
                      className="object-contain p-1.5"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#159D63]">
                          {product.category}
                        </p>
                        <h3 className="text-sm font-bold text-neutral-900">
                          {product.name}
                        </h3>
                        <p className="text-xs text-neutral-500">
                          {product.packSize}
                          {product.selectedColor
                            ? ` · ${product.selectedColor}`
                            : ""}{" "}
                          · {product.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-neutral-400 transition-colors hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-neutral-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="p-1.5 text-neutral-600 hover:text-black"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="p-1.5 text-neutral-600 hover:text-black"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-neutral-900">
                        {formatInr(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatInr(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-semibold text-[#159D63]">
                  <span>Bulk Trade Savings ({discountPercent}%)</span>
                  <span>-{formatInr(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-bold text-neutral-950">
                <span>Estimated Total</span>
                <span>{formatInr(finalTotal)}</span>
              </div>
            </div>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={clearCart}
                className="rounded-full border border-neutral-300 px-4 py-3 text-xs font-bold uppercase tracking-wider text-neutral-700 transition-colors hover:bg-neutral-100"
              >
                Clear
              </button>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex flex-1 items-center justify-center rounded-full bg-[#1C1D1F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
