"use client";

import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/data/catalog";
import { useGetCategoriesQuery } from "@/lib/store/services/catalogApi";
import type { CategoryItem } from "@/types/store";

interface CategoryGridProps {
  categories?: CategoryItem[];
}

export function CategoryGrid({ categories = CATEGORIES }: CategoryGridProps) {
  const { data: rtkCategories } = useGetCategoriesQuery();
  const activeCategories = rtkCategories ?? categories;

  return (
    <section
      id="categories"
      className="mx-auto max-w-6xl px-4 pt-16 pb-10 sm:px-6"
    >
      <h2 className="text-center text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
        Shop by Category
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {activeCategories.map((category) => (
          <div
            key={category.id}
            className={`${category.bgClass} flex min-h-[208px] items-center justify-between gap-4 rounded-xl px-7 py-6 transition-transform duration-200 hover:-translate-y-0.5`}
          >
            <div className="max-w-[54%]">
              <h3 className="text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl">
                {category.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-700 sm:text-[13px]">
                {category.description}
              </p>
              <Link
                href={category.href}
                className="mt-5 inline-flex items-center justify-center rounded-full bg-[#222325] px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
              >
                SHOP NOW
              </Link>
            </div>

            <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-44">
              <Image
                src={category.image}
                alt={category.imageAlt}
                fill
                className="object-contain mix-blend-multiply"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
