"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import { useCart } from "@/context/cart-context";
import type { ProductItem } from "@/types/store";

const EMPTY_PRODUCTS: ProductItem[] = [];

export function SearchModal() {
  const { isSearchOpen, closeSearch, addToCart, openCart } = useCart();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [isSearchOpen, query]);

  const { data: rtkProductsData } = useGetProductsQuery(
    {
      q: debouncedQuery || undefined,
      limit: 50,
    },
    { skip: !isSearchOpen }
  );

  const catalogProducts = rtkProductsData?.items ?? EMPTY_PRODUCTS;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogProducts.slice(0, 6);
    return catalogProducts.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)
    );
  }, [catalogProducts, query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-20 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search coatings catalog"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white text-neutral-950 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4">
          <Search className="size-5 text-neutral-400" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Nerolac, Meena Dyes, thinners, PU colors, lacquers..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-4">
          {matches.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">
              No coatings matched &ldquo;{query}&rdquo;. Try searching for
              Stoving, Meena Dye, Thinner, PU White, or Lacquer.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {matches.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-4 py-3 px-2 rounded-lg hover:bg-neutral-50"
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={closeSearch}
                    className="flex items-center gap-3.5 hover:opacity-85"
                  >
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                      <Image
                        src={product.image}
                        alt={product.imageAlt}
                        fill
                        unoptimized={product.image.startsWith("http")}
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#159D63]">
                        {product.category} · {product.sku}
                      </p>
                      <p className="text-sm font-bold text-neutral-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        ₹{product.price.toLocaleString("en-IN")} ·{" "}
                        {product.packSize}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product);
                      closeSearch();
                      openCart();
                    }}
                    className="rounded-full bg-[#1C1D1F] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
