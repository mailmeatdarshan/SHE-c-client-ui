"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import { getProductOverview } from "@/data/product-details";
import { useCart } from "@/context/cart-context";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import type { ProductItem } from "@/types/store";

const COLOR_SWATCH_HEX: Record<string, string> = {
  red: "#DC2626",
  blue: "#2563EB",
  green: "#16A34A",
  yellow: "#EAB308",
  brown: "#78350F",
  pink: "#EC4899",
  violet: "#7C3AED",
  orange: "#EA580C",
  black: "#111827",
  white: "#F9FAFB",
  clear: "#E5E7EB",
};

const LITER_OPTIONS = [1, 2, 3, 4, 5] as const;

function extractColorOptions(product: ProductItem): string[] {
  const colorAttr = product.attributes?.find(
    (attr) =>
      attr.name.toLowerCase() === "color" ||
      attr.name.toLowerCase() === "colors" ||
      attr.name.toLowerCase() === "shade"
  );
  if (!colorAttr) return [];
  if (Array.isArray(colorAttr.value)) {
    return colorAttr.value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof colorAttr.value === "string" && colorAttr.value.includes(",")) {
    return colorAttr.value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return typeof colorAttr.value === "string" && colorAttr.value.trim()
    ? [colorAttr.value.trim()]
    : [];
}

interface ProductBuyBoxProps {
  product: ProductItem;
  relatedProducts?: ProductItem[];
}

export function ProductBuyBox({
  product,
  relatedProducts = [],
}: ProductBuyBoxProps) {
  const { addToCart, lastAddedId, openCart } = useCart();

  const galleryImages = useMemo(
    () => [
      { src: product.image, alt: product.imageAlt },
      { src: "/images/feat-yellow.jpg", alt: `${product.name} finish sample` },
      { src: "/images/she-showcase.jpg", alt: "Shri Hari Enterprises industrial coatings" },
      { src: "/images/learn-flatlay.jpg", alt: "Shri Hari shade deck and pigments" },
    ],
    [product.image, product.imageAlt, product.name]
  );

  const colorOptions = useMemo(() => extractColorOptions(product), [product]);
  const [selectedColor, setSelectedColor] = useState<string>(
    colorOptions[0] ?? ""
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState<number>(1);

  // Authoritative 1L base unit price from server priceConfiguration
  const unitPrice1L = Math.round(product.price);
  const basePackLabel = product.packSize || "1L";
  const lineSubtotal = unitPrice1L * quantity;

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 20 });
  const activeRelated = rtkProductsData?.items ?? relatedProducts;

  const alsoLikeProducts = useMemo(
    () => activeRelated.filter((p) => p.id !== product.id).slice(0, 4),
    [product.id, activeRelated]
  );

  const isCurrentAdded = lastAddedId === product.id;

  const handlePrimaryAdd = () => {
    const activeColor = selectedColor || colorOptions[0] || undefined;
    const itemToAdd: ProductItem = {
      ...product,
      packSize: basePackLabel,
      price: unitPrice1L,
      ...(activeColor ? { selectedColor: activeColor } : {}),
    };
    addToCart(itemToAdd, quantity);
    openCart();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:sticky lg:top-24 lg:col-span-6">
          <div className="flex gap-3 sm:flex-col">
            {galleryImages.map((img, idx) => {
              const active = idx === selectedImageIdx;
              return (
                <button
                  key={`${img.src}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View gallery image ${idx + 1}`}
                  className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition-all ${
                    active
                      ? "border-[#18B872] shadow-xs"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    unoptimized={img.src.startsWith("http")}
                    className="object-cover p-1"
                  />
                </button>
              );
            })}
          </div>

          <div className="relative aspect-square flex-1 overflow-hidden rounded-2xl border border-neutral-100 bg-white">
            {product.discountBadge && (
              <span className="absolute left-4 top-4 z-10 rounded-xs bg-[#D93829] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                {product.discountBadge}
              </span>
            )}
            <Image
              src={galleryImages[selectedImageIdx].src}
              alt={galleryImages[selectedImageIdx].alt}
              fill
              priority
              unoptimized={galleryImages[selectedImageIdx].src.startsWith("http")}
              className="object-contain p-6"
            />
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50"
            >
              <ZoomIn className="size-4" />
            </button>
          </div>
        </div>

        {/* Right Purchase Column */}
        <div className="lg:col-span-6">
          <Link
            href="#product-reviews"
            className="inline-flex items-center gap-2 hover:opacity-80"
          >
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`size-4 ${
                    product.reviewCountNum > 0 && idx < product.rating
                      ? "fill-[#F5C542] text-[#F5C542]"
                      : "text-neutral-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-neutral-600">
              {product.reviewCountNum > 0
                ? product.reviewCount
                : "Write the first review"}
            </span>
          </Link>

          <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
            {product.name}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-neutral-700">
            {getProductOverview(product)}
          </p>

          <div className="mt-4 space-y-2 border-y border-neutral-100 py-3.5 text-xs text-neutral-700">
            <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
              <Award className="size-4 text-[#159D63]" />
              <span>Industrial &amp; Trade Grade · +18% GST</span>
            </div>
            <p className="text-neutral-600">
              Base unit price:{" "}
              <strong className="text-neutral-900">
                ₹{unitPrice1L.toLocaleString("en-IN")} / {basePackLabel}
              </strong>{" "}
              (excluding 18% GST calculated server-side at checkout).
            </p>
          </div>

          {/* Color Selector (shown only when product defines real Color options) */}
          {colorOptions.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-bold text-neutral-900">
                Select Color:{" "}
                <span className="font-semibold text-[#159D63]">
                  {selectedColor || colorOptions[0]}
                </span>
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {colorOptions.map((colorName) => {
                  const isSelected =
                    (selectedColor || colorOptions[0]) === colorName;
                  const swatch =
                    COLOR_SWATCH_HEX[colorName.toLowerCase()] ?? "#9CA3AF";
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setSelectedColor(colorName)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-left text-xs transition-all duration-200 active:scale-95 ${
                        isSelected
                          ? "border-[#18B872] bg-[#F2FCF7] font-bold text-neutral-900 ring-1 ring-[#18B872]"
                          : "border-neutral-200 text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50"
                      }`}
                    >
                      <span
                        className="size-5 shrink-0 rounded-full border border-black/15 shadow-inner"
                        style={{ backgroundColor: swatch }}
                      />
                      <span className="truncate">{colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Liter Selection (1L to 5L smooth squash sliding toggle) */}
          <div className="mt-6">
            <p className="text-xs font-bold text-neutral-900">
              Select Quantity (1 to 5 Liters)
            </p>
            <div
              role="group"
              aria-label="Select liters"
              className="relative mt-2.5 grid grid-cols-5 overflow-hidden rounded-full border border-neutral-300 bg-white p-1 shadow-2xs"
            >
              {/* Animated sliding & squashing green pill */}
              <div
                aria-hidden="true"
                className="she-squash-thumb pointer-events-none absolute inset-y-1 left-1"
                style={{
                  width: "calc((100% - 0.5rem) / 5)",
                  transform: `translate3d(${(quantity - 1) * 100}%, 0, 0)`,
                }}
              >
                <div
                  key={quantity}
                  className="she-squash-pill-body size-full rounded-full bg-[#18B872] shadow-sm"
                />
              </div>

              {LITER_OPTIONS.map((liters) => {
                const isSelected = quantity === liters;
                return (
                  <button
                    key={liters}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setQuantity(liters)}
                    className="relative z-10 rounded-full px-2 py-2 text-center transition-colors duration-200 active:scale-95"
                  >
                    <span
                      className={`block text-xs font-bold leading-tight transition-colors duration-200 ${
                        isSelected ? "text-white" : "text-neutral-800"
                      }`}
                    >
                      {liters}L
                    </span>
                    <span
                      className={`block text-[10px] font-semibold transition-colors duration-200 ${
                        isSelected ? "text-white/95" : "text-neutral-500"
                      }`}
                    >
                      ₹{(unitPrice1L * liters).toLocaleString("en-IN")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper + Primary Add to Cart */}
          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex h-12 items-center gap-3 rounded-full border border-neutral-200 bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease liters"
                className="flex size-8 items-center justify-center rounded-full bg-[#18B872] text-white transition-transform duration-150 hover:bg-[#149F62] active:scale-90"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold text-neutral-900">
                {quantity}L
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                aria-label="Increase liters"
                className="flex size-8 items-center justify-center rounded-full bg-[#18B872] text-white transition-transform duration-150 hover:bg-[#149F62] active:scale-90"
              >
                <Plus className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrimaryAdd}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#18B872] px-6 text-xs font-extrabold uppercase tracking-wider text-white transition-all duration-150 hover:bg-[#149F62] active:scale-[0.98]"
            >
              {isCurrentAdded ? (
                <>
                  <Check className="size-4" />
                  <span>ADDED TO CART</span>
                </>
              ) : (
                <span>
                  ADD {quantity}L TO CART — ₹
                  {lineSubtotal.toLocaleString("en-IN")} + GST
                </span>
              )}
            </button>
          </div>

          {/* GST + Lab Verified + Shipping */}
          <div className="mt-4 space-y-3">
            <p className="flex items-center gap-1.5 text-[11px] text-neutral-700">
              <strong className="text-neutral-900">GST Input Eligible</strong>
              <span>· Save up to 18% on B2B trade invoices ·</span>
              <Link href="#faq" className="underline hover:text-black">
                Learn more
              </Link>
            </p>

            <div className="flex items-center gap-3.5 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-2xs">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3B82F6]">
                <ShieldCheck className="size-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-neutral-800">
                  Batch-Tested in ISO 9001 Lab{" "}
                  <span className="ml-1 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700">
                    NOV 2026
                  </span>
                </p>
                <Link
                  href="#whats-inside"
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-600 hover:text-neutral-900"
                >
                  <span>12-point UV, adhesion &amp; viscosity verified</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="size-4 text-neutral-400" />
                Pan-India dispatch with batch shade guarantee &amp; GST invoice
              </span>
              <Link href="#faq" className="underline hover:text-neutral-800">
                quality guarantee
              </Link>
            </div>

            <p className="text-[11px] italic text-neutral-700">
              Due to high project volume, custom-tinted batches ship within 2–3
              business days.
            </p>
          </div>

          {/* You may also like */}
          <div className="mt-8 border-t border-neutral-200 pt-6">
            <h2 className="text-base font-extrabold text-neutral-900">
              You may also like:
            </h2>

            <div className="relative mt-4 flex items-center gap-2">
              <Link
                href="/shop"
                aria-label="Browse previous products"
                className="hidden size-7 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 sm:flex"
              >
                <ArrowLeft className="size-4" />
              </Link>

              <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
                {alsoLikeProducts.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col items-center rounded-xl border border-neutral-100 bg-white p-3 text-center shadow-2xs"
                  >
                    <Link
                      href={`/products/${item.id}`}
                      className="relative h-20 w-full"
                    >
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        unoptimized={item.image.startsWith("http")}
                        className="object-contain"
                      />
                    </Link>
                    <Link
                      href={`/products/${item.id}`}
                      className="mt-2 line-clamp-1 text-xs font-bold text-neutral-900 hover:text-[#159D63]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] font-semibold text-neutral-600">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>
                    <span className="mt-2 w-full rounded-md border border-neutral-200 px-2 py-1 text-[10px] text-neutral-600">
                      {item.packSize}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(item, 1)}
                      className="mt-2 w-full rounded-full bg-[#222325] py-1.5 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
                    >
                      {lastAddedId === item.id ? "ADDED" : "ADD"}
                    </button>
                  </div>
                ))}
              </div>

              <Link
                href="/shop"
                aria-label="View more products"
                className="hidden size-7 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 sm:flex"
              >
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Image Zoom Lightbox */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product preview"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative aspect-square w-full max-w-xl overflow-hidden rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute right-4 top-4 z-10 rounded-full bg-neutral-100 p-2 text-neutral-700 hover:bg-neutral-200"
            >
              <X className="size-5" />
            </button>
            <Image
              src={galleryImages[selectedImageIdx].src}
              alt={galleryImages[selectedImageIdx].alt}
              fill
              unoptimized={galleryImages[selectedImageIdx].src.startsWith("http")}
              className="object-contain p-8"
            />
          </div>
        </div>
      )}
    </section>
  );
}
