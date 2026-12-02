"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Star } from "lucide-react";
import { CATEGORIES, FEATURED_PRODUCTS } from "@/data/catalog";
import { useCart } from "@/context/cart-context";

const PAGE_SIZE = 4;

export function FeaturedProducts() {
  const {
    addToCart,
    lastAddedId,
    activeCategoryFilter,
    setActiveCategoryFilter,
  } = useCart();
  const [startIndex, setStartIndex] = useState(0);

  const filteredProducts = useMemo(() => {
    if (!activeCategoryFilter) return FEATURED_PRODUCTS;
    const matches = FEATURED_PRODUCTS.filter(
      (item) => item.categorySlug === activeCategoryFilter
    );
    return matches.length > 0 ? matches : FEATURED_PRODUCTS;
  }, [activeCategoryFilter]);

  const maxStart = Math.max(0, filteredProducts.length - PAGE_SIZE);
  const safeStart = Math.min(startIndex, maxStart);
  const visibleProducts = filteredProducts.slice(
    safeStart,
    safeStart + PAGE_SIZE
  );

  const activeCategoryName = useMemo(() => {
    if (!activeCategoryFilter) return null;
    return (
      CATEGORIES.find((cat) => cat.id === activeCategoryFilter)?.title ?? null
    );
  }, [activeCategoryFilter]);

  const handlePrev = () => {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  return (
    <section
      id="featured-products"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
          Featured Products
        </h2>
        <p className="mt-2.5 text-sm text-neutral-600">
          Discover our best-selling coatings, trusted by contractors, builders,
          and industrial finishers.
        </p>

        {activeCategoryName && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#76D7A8] bg-[#F2FCF7] px-4 py-1.5 text-xs font-semibold text-[#148F59]">
            <span>Showing: {activeCategoryName}</span>
            <button
              type="button"
              onClick={() => {
                setActiveCategoryFilter(null);
                setStartIndex(0);
              }}
              className="underline hover:text-neutral-900"
            >
              Show All
            </button>
          </div>
        )}
      </div>

      <div className="relative mt-10 flex items-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous products"
          className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-[#CBEED9] text-[#159D63] transition-colors hover:bg-[#B2E6C7] md:flex"
        >
          <ArrowLeft className="size-4" />
        </button>

        <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => {
            const isAdded = lastAddedId === product.id;

            return (
              <article
                key={product.id}
                className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-5 py-6 text-center transition-shadow hover:shadow-md"
              >
                <span className="rounded border border-[#76D7A8] bg-[#F2FCF7] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#148F59]">
                  {product.category}
                </span>

                <div className="relative my-5 h-36 w-36">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    className="object-contain"
                  />
                </div>

                <div className="flex items-center justify-center gap-1">
                  <div className="flex items-center gap-0.5 text-[#F5C542]">
                    {Array.from({ length: product.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="size-3.5 fill-[#F5C542] text-[#F5C542]"
                      />
                    ))}
                  </div>
                  <span className="ml-1 text-[11px] text-neutral-500">
                    {product.reviewCount}
                  </span>
                </div>

                <h3 className="mt-2 flex min-h-[42px] items-center text-[15px] font-bold leading-snug text-neutral-900">
                  {product.name}
                </h3>

                <p className="mt-1 text-sm font-bold text-neutral-900">
                  ₹{product.price.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-medium text-neutral-500">
                    / {product.packSize}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className={`mt-4 inline-flex w-full max-w-[180px] items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors ${
                    isAdded
                      ? "bg-[#18B872]"
                      : "bg-[#222325] hover:bg-black"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="size-3.5" />
                      <span>ADDED TO CART</span>
                    </>
                  ) : (
                    <span>ADD TO CART</span>
                  )}
                </button>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next products"
          className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-[#18B872] text-white transition-colors hover:bg-[#149F62] md:flex"
        >
          <ArrowRight className="size-4" />
        </button>
      </div>

      <div className="mt-9 flex justify-center">
        <button
          type="button"
          onClick={() => {
            setActiveCategoryFilter(null);
            setStartIndex(0);
          }}
          className="inline-flex items-center gap-2.5 rounded-full border-2 border-neutral-900 bg-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-neutral-900 transition-colors hover:bg-neutral-50"
        >
          <span>SHOP ALL PRODUCTS</span>
          <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
            <ArrowRight className="size-3.5" />
          </span>
        </button>
      </div>
    </section>
  );
}
