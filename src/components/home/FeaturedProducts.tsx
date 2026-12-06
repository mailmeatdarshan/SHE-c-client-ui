"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CATEGORIES, FEATURED_PRODUCTS } from "@/data/catalog";
import { useCart } from "@/context/cart-context";
import {
  useGetCategoriesQuery,
  useGetProductsQuery,
} from "@/lib/store/services/catalogApi";
import { ProductCard } from "@/components/shared/ProductCard";
import type { CategoryItem, ProductItem } from "@/types/store";

const PAGE_SIZE = 4;

interface FeaturedProductsProps {
  products?: ProductItem[];
  categories?: CategoryItem[];
}

export function FeaturedProducts({
  products = FEATURED_PRODUCTS,
  categories = CATEGORIES,
}: FeaturedProductsProps) {
  const {
    addToCart,
    lastAddedId,
    activeCategoryFilter,
    setActiveCategoryFilter,
  } = useCart();
  const [startIndex, setStartIndex] = useState(0);

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 100 });
  const { data: rtkCategories } = useGetCategoriesQuery();

  const activeProducts = rtkProductsData?.items ?? products;
  const activeCategories = rtkCategories ?? categories;

  const filteredProducts = useMemo(() => {
    if (!activeCategoryFilter) return activeProducts;
    const matches = activeProducts.filter(
      (item) => item.categorySlug === activeCategoryFilter
    );
    return matches.length > 0 ? matches : activeProducts;
  }, [activeCategoryFilter, activeProducts]);

  const maxStart = Math.max(0, filteredProducts.length - PAGE_SIZE);
  const safeStart = Math.min(startIndex, maxStart);
  const visibleProducts = filteredProducts.slice(
    safeStart,
    safeStart + PAGE_SIZE
  );

  const activeCategoryName = useMemo(() => {
    if (!activeCategoryFilter) return null;
    return (
      activeCategories.find((cat) => cat.id === activeCategoryFilter)?.title ??
      null
    );
  }, [activeCategoryFilter, activeCategories]);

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
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isAdded={lastAddedId === product.id}
              onAddToCart={addToCart}
              showPackSuffix
            />
          ))}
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
        <Link
          href="/shop"
          className="inline-flex items-center gap-2.5 rounded-full border-2 border-neutral-900 bg-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-neutral-900 transition-colors hover:bg-neutral-50"
        >
          <span>SHOP ALL PRODUCTS</span>
          <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
            <ArrowRight className="size-3.5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
