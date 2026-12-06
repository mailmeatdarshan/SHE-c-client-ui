"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import {
  CATEGORIES,
  FEATURED_PRODUCTS,
  SHOP_FILTER_TABS,
} from "@/data/catalog";
import { useCart } from "@/context/cart-context";
import {
  useGetCategoriesQuery,
  useGetProductsQuery,
} from "@/lib/store/services/catalogApi";
import { ProductCard } from "@/components/shared/ProductCard";
import type { CategoryItem, ProductItem } from "@/types/store";

type SortOption = "featured" | "best-selling" | "price-asc" | "price-desc";

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  "best-selling": "Best Selling",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
};

interface ShopCollectionProps {
  initialCategory?: string;
  initialProducts?: ProductItem[];
  categories?: CategoryItem[];
}

export function ShopCollection({
  initialCategory = "all",
  initialProducts = FEATURED_PRODUCTS,
  categories = CATEGORIES,
}: ShopCollectionProps) {
  const { addToCart, lastAddedId } = useCart();

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 100 });
  const { data: rtkCategories } = useGetCategoriesQuery();

  const activeProducts = rtkProductsData?.items ?? initialProducts;
  const activeCategories = rtkCategories ?? categories;

  const filterTabs = useMemo(() => {
    const baseTabs = [
      { id: "all", label: "All" },
      { id: "best-sellers", label: "Best Sellers" },
    ];
    const seenIds = new Set(baseTabs.map((t) => t.id));
    const categoryTabs = activeCategories
      .filter((c) => !seenIds.has(c.id))
      .map((c) => ({ id: c.id, label: c.title }));

    return categoryTabs.length > 0
      ? [...baseTabs, ...categoryTabs]
      : [...SHOP_FILTER_TABS];
  }, [activeCategories]);

  const validInitial = filterTabs.some((tab) => tab.id === initialCategory)
    ? initialCategory
    : "all";

  const [activeTab, setActiveTab] = useState<string>(validInitial);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const activeTabLabel =
    filterTabs.find((tab) => tab.id === activeTab)?.label ?? "All";

  const displayedProducts = useMemo(() => {
    const filtered = activeProducts.filter((product) => {
      if (activeTab === "all") return true;
      if (activeTab === "best-sellers") return Boolean(product.isBestSeller);
      return (
        product.categorySlug === activeTab ||
        product.category.toLowerCase() === activeTabLabel.toLowerCase()
      );
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "best-selling":
        sorted.sort((a, b) => b.reviewCountNum - a.reviewCountNum);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }
    return sorted;
  }, [activeProducts, activeTab, activeTabLabel, sortBy]);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6">
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white md:grid-cols-2">
        <div className="flex items-center px-8 py-12 sm:px-12 md:py-16">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
            {activeTab === "all" ? "All products" : activeTabLabel}
          </h1>
        </div>

        <div className="relative h-56 w-full sm:h-64 md:h-[260px]">
          <Image
            src="/images/shop-banner.jpg"
            alt="Shri Hari Enterprises Sedacryl Class A paint tins, thinner, brush, and shade cards"
            fill
            priority
            className="object-cover object-right"
          />
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Product category filters"
          className="flex flex-wrap items-center gap-2.5"
        >
          {filterTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-[#222325] text-white"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative inline-flex items-center gap-1.5 self-start text-xs sm:self-auto">
          <span className="text-neutral-500">Sort by</span>
          <div className="relative inline-flex items-center">
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="cursor-pointer appearance-none bg-transparent pr-5 font-bold text-neutral-900 outline-none"
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                <option key={option} value={option}>
                  {SORT_LABELS[option]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 size-3.5 text-neutral-700" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {displayedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isAdded={lastAddedId === product.id}
            onAddToCart={addToCart}
          />
        ))}
      </div>
    </section>
  );
}
