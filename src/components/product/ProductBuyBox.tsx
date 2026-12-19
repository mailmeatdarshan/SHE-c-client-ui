"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import {
  getProductOverview,
  PRODUCT_PACK_OPTIONS,
  PRODUCT_SHADES,
} from "@/data/product-details";
import { useCart } from "@/context/cart-context";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import type { ProductItem } from "@/types/store";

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
      { src: "/images/feat-yellow.jpg", alt: `${product.name} glossy finish sample` },
      { src: "/images/she-showcase.jpg", alt: "Shri Hari Sedacryl Class A open tins" },
      { src: "/images/learn-flatlay.jpg", alt: "Shri Hari shade fan deck and pigments" },
    ],
    [product.image, product.imageAlt, product.name]
  );

  const packOptions = useMemo(() => {
    if (product.priceOptions && product.priceOptions.length > 0) {
      return product.priceOptions.slice(0, 3).map((opt) => ({
        id: `opt-${opt.label}`,
        label: opt.label,
        sublabel: `₹${opt.price.toLocaleString("en-IN")}`,
        directPrice: opt.price,
        multiplier: 1,
        discountPercent: 0,
      }));
    }
    return PRODUCT_PACK_OPTIONS.map((opt) => ({
      ...opt,
      directPrice: null as number | null,
    }));
  }, [product.priceOptions]);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [selectedShadeId, setSelectedShadeId] = useState(PRODUCT_SHADES[1].id);
  const [selectedPackId, setSelectedPackId] = useState(packOptions[0].id);
  const [purchaseMode, setPurchaseMode] = useState<"subscribe" | "one-time">(
    "subscribe"
  );
  const [deliveryInterval, setDeliveryInterval] = useState("30 days: save 10%");
  const [quantity, setQuantity] = useState(1);

  const selectedPack =
    packOptions.find((p) => p.id === selectedPackId) ?? packOptions[0];

  const basePackTotal =
    selectedPack.directPrice !== null
      ? Math.round(selectedPack.directPrice)
      : Math.round(
          product.price *
            selectedPack.multiplier *
            (1 - selectedPack.discountPercent / 100)
        );
  const subscribePrice = Math.round(basePackTotal * 0.9);
  const activeUnitPrice =
    purchaseMode === "subscribe" ? subscribePrice : basePackTotal;

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 20 });
  const activeRelated = rtkProductsData?.items ?? relatedProducts;

  const alsoLikeProducts = useMemo(
    () => activeRelated.filter((p) => p.id !== product.id).slice(0, 4),
    [product.id, activeRelated]
  );

  const isCurrentAdded = lastAddedId === product.id;

  const handlePrimaryAdd = () => {
    const itemToAdd: ProductItem =
      selectedPack.directPrice !== null
        ? {
            ...product,
            price: activeUnitPrice,
            packSize: selectedPack.label,
          }
        : product;
    addToCart(itemToAdd, quantity * selectedPack.multiplier);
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
              <span>Contractor &amp; Specifier Choice</span>
            </div>
            <p>
              <strong>420+ industrial applicators</strong> specify Shri Hari
              coatings for consistent batch durability.{" "}
              <Link href="#whats-inside" className="underline hover:text-black">
                Learn more
              </Link>
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <div className="flex -space-x-1.5">
                <span className="flex size-5 items-center justify-center rounded-full border border-white bg-[#222325] text-[9px] font-bold text-white">
                  RS
                </span>
                <span className="flex size-5 items-center justify-center rounded-full border border-white bg-[#159D63] text-[9px] font-bold text-white">
                  NG
                </span>
                <span className="flex size-5 items-center justify-center rounded-full border border-white bg-[#D97706] text-[9px] font-bold text-white">
                  VK
                </span>
              </div>
              <Link
                href="#product-reviews"
                className="font-semibold text-neutral-900 hover:underline"
              >
                Read their reviews &rsaquo;
              </Link>
            </div>
          </div>

          {/* Shade / Finish Swatches */}
          <div className="mt-5">
            <p className="text-xs font-bold text-neutral-900">Shade &amp; Finish</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {PRODUCT_SHADES.map((shade) => {
                const isSelected = selectedShadeId === shade.id;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => setSelectedShadeId(shade.id)}
                    className={`flex items-center gap-2.5 rounded-full border px-2.5 py-1.5 text-left text-xs transition-all ${
                      isSelected
                        ? "border-[#18B872] bg-[#F2FCF7] font-bold text-neutral-900 ring-1 ring-[#18B872]"
                        : "border-transparent text-neutral-600 hover:border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <span
                      className="size-6 shrink-0 rounded-full border border-black/15 shadow-inner"
                      style={{ backgroundColor: shade.swatchHex }}
                    />
                    <span className="truncate">{shade.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pack Quantity Tiers */}
          <div className="mt-6">
            <p className="text-xs font-bold text-neutral-900">
              {product.priceOptions && product.priceOptions.length > 0
                ? "Pack Size"
                : "Quantity"}
            </p>
            <div
              className="mt-2.5 grid overflow-hidden rounded-full border border-neutral-300 bg-white p-0.5"
              style={{
                gridTemplateColumns: `repeat(${packOptions.length}, minmax(0, 1fr))`,
              }}
            >
              {packOptions.map((option) => {
                const isSelected = selectedPackId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedPackId(option.id)}
                    className={`rounded-full px-3 py-2 text-center transition-colors ${
                      isSelected
                        ? "bg-[#18B872] text-white"
                        : "text-neutral-800 hover:bg-neutral-50"
                    }`}
                  >
                    <span className="block text-xs font-bold leading-tight">
                      {option.label}
                    </span>
                    {option.sublabel && (
                      <span
                        className={`block text-[10px] font-semibold ${
                          isSelected ? "text-white/95" : "text-neutral-500"
                        }`}
                      >
                        {option.sublabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Purchase Mode Options */}
          <div className="mt-5 space-y-3">
            <div
              onClick={() => setPurchaseMode("subscribe")}
              className={`relative cursor-pointer rounded-xl border p-4 transition-colors ${
                purchaseMode === "subscribe"
                  ? "border-[#F4C48F] bg-[#FFF6EB]"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
            >
              <span className="absolute -top-2.5 right-4 rounded-full bg-[#18B872] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                SAVE 10%
              </span>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex size-4 items-center justify-center rounded-full border ${
                      purchaseMode === "subscribe"
                        ? "border-neutral-900"
                        : "border-neutral-400"
                    }`}
                  >
                    {purchaseMode === "subscribe" && (
                      <span className="size-2 rounded-full bg-neutral-900" />
                    )}
                  </span>
                  <span className="text-sm font-bold text-neutral-900">
                    Subscribe &amp; Save
                  </span>
                  <Info className="size-3.5 text-neutral-400" />
                </div>

                <div className="text-right text-sm font-extrabold text-neutral-900">
                  <span className="mr-1.5 text-xs font-medium text-neutral-400 line-through">
                    ₹{basePackTotal.toLocaleString("en-IN")}
                  </span>
                  <span>₹{subscribePrice.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 pl-6 text-xs text-neutral-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-neutral-700" />
                  <span>Save 10% on scheduled dealer &amp; site reorders</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-neutral-700" />
                  <span>No lock-in. Pause or adjust anytime.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-neutral-700" />
                  <span>
                    <strong>Contractor Rewards:</strong> 5% trade credit on all
                    orders + priority tinting!
                  </span>
                </li>
              </ul>

              <div className="mt-3.5">
                <label className="block text-[11px] font-bold text-neutral-800">
                  Deliver every:
                </label>
                <div className="relative mt-1">
                  <select
                    value={deliveryInterval}
                    onChange={(e) => setDeliveryInterval(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full appearance-none rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 pr-9 text-xs font-medium text-neutral-900 outline-none focus:border-neutral-900"
                  >
                    <option value="30 days: save 10%">30 days: save 10%</option>
                    <option value="60 days: save 10%">60 days: save 10%</option>
                    <option value="90 days: save 10%">90 days: save 10%</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPurchaseMode("one-time")}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                purchaseMode === "one-time"
                  ? "border-neutral-900 bg-neutral-50"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex size-4 items-center justify-center rounded-full border ${
                    purchaseMode === "one-time"
                      ? "border-neutral-900"
                      : "border-neutral-400"
                  }`}
                >
                  {purchaseMode === "one-time" && (
                    <span className="size-2 rounded-full bg-neutral-900" />
                  )}
                </span>
                <span className="text-sm font-bold text-neutral-900">
                  One-time
                </span>
              </div>
              <span className="text-sm font-extrabold text-neutral-900">
                ₹{basePackTotal.toLocaleString("en-IN")}
              </span>
            </button>
          </div>

          {/* Quantity Stepper + Primary Add to Cart */}
          <div className="mt-5 flex items-center gap-3">
            <div className="inline-flex h-12 items-center gap-3 rounded-full border border-neutral-200 bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex size-8 items-center justify-center rounded-full bg-[#18B872] text-white transition-colors hover:bg-[#149F62]"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-5 text-center text-sm font-bold text-neutral-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex size-8 items-center justify-center rounded-full bg-[#18B872] text-white transition-colors hover:bg-[#149F62]"
              >
                <Plus className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrimaryAdd}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#18B872] px-6 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#149F62]"
            >
              {isCurrentAdded ? (
                <>
                  <Check className="size-4" />
                  <span>ADDED TO CART</span>
                </>
              ) : (
                <span>
                  ADD TO CART — ₹
                  {(activeUnitPrice * quantity).toLocaleString("en-IN")}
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
                Free dispatch on orders ₹5,000+, plus batch shade guarantee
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
