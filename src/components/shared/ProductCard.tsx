"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Star } from "lucide-react";
import type { ProductItem } from "@/types/store";

interface ProductCardProps {
  product: ProductItem;
  isAdded: boolean;
  onAddToCart: (product: ProductItem) => void;
  showPackSuffix?: boolean;
}

export function ProductCard({
  product,
  isAdded,
  onAddToCart,
  showPackSuffix = false,
}: ProductCardProps) {
  const productHref = `/products/${product.id}`;

  return (
    <article className="group flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-5 py-6 text-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-lg">
      <span className="rounded border border-[#76D7A8] bg-[#F2FCF7] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#148F59]">
        {product.category}
      </span>

      <Link
        href={productHref}
        className="relative my-5 block h-36 w-full transition-transform duration-200 hover:scale-[1.03]"
      >
        {product.discountBadge && (
          <span className="absolute left-1 top-0 z-10 rounded-xs bg-[#D93829] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
            {product.discountBadge}
          </span>
        )}
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          unoptimized={product.image.startsWith("http")}
          className="object-contain"
        />
      </Link>

      <Link
        href={productHref}
        className="flex items-center justify-center gap-1 hover:opacity-80"
      >
        {product.reviewCountNum > 0 && (
          <div className="flex items-center gap-0.5 text-[#F5C542]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`size-3.5 ${
                  idx < product.rating
                    ? "fill-[#F5C542] text-[#F5C542]"
                    : "text-neutral-300"
                }`}
              />
            ))}
          </div>
        )}
        <span
          className={`text-[11px] text-neutral-500 ${
            product.reviewCountNum > 0 ? "ml-1" : ""
          }`}
        >
          {product.reviewCount}
        </span>
      </Link>

      <h3 className="mt-2 flex min-h-[44px] items-center text-[15px] font-bold leading-snug text-neutral-900">
        <Link href={productHref} className="hover:text-[#159D63] transition-colors">
          {product.name}
        </Link>
      </h3>

      <p className="mt-1 text-sm font-bold text-neutral-900">
        {product.originalPrice && (
          <span className="mr-1.5 text-xs font-medium text-neutral-400 line-through">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
        )}
        <span>
          {product.originalPrice || !showPackSuffix ? "From " : ""}₹
          {product.price.toLocaleString("en-IN")}
        </span>
        {showPackSuffix && (
          <span className="text-xs font-medium text-neutral-500">
            {" "}
            / {product.packSize}
          </span>
        )}
      </p>

      <button
        type="button"
        onClick={() => onAddToCart(product)}
        className={`mt-4 inline-flex w-full max-w-[190px] items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors ${
          isAdded ? "bg-[#18B872]" : "bg-[#222325] hover:bg-black"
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
}
