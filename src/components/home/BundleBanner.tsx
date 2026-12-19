"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  fetchPublicPromos,
  getBestFreeShippingOffer,
  getBestPercentageOffer,
  type PublicPromosResponse,
} from "@/lib/promos-api";

export function BundleBanner() {
  const [promos, setPromos] = useState<PublicPromosResponse | null>(null);

  useEffect(() => {
    let active = true;
    void fetchPublicPromos().then((data) => {
      if (active) setPromos(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const bestDiscount = promos ? getBestPercentageOffer(promos.offers) : null;
  const bestFreeShip = promos ? getBestFreeShippingOffer(promos.offers) : null;

  return (
    <section
      id="bundles"
      aria-label="Project bundle offers"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#D5E7EF] via-[#DFECEF] to-[#EAE0D0]"
    >
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
        <div className="relative z-10 px-4 py-14 sm:px-6 lg:col-span-5 lg:px-8 lg:py-20">
          <p className="text-xs font-medium text-neutral-700 sm:text-sm">
            {bestFreeShip
              ? `${bestFreeShip.title} · Code: ${bestFreeShip.code}`
              : "Industrial & trade pricing across all five coating categories"}
          </p>
          <h2 className="mt-2.5 text-3xl font-extrabold leading-[1.12] tracking-tight text-neutral-900 sm:text-4xl">
            Discover bundle deals for every project
          </h2>
          {bestDiscount && (
            <p className="mt-2.5 text-xs font-semibold text-neutral-800">
              Apply code{" "}
              <span className="rounded bg-black px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                {bestDiscount.code}
              </span>{" "}
              at checkout for {bestDiscount.discount}% OFF.
            </p>
          )}
          <div className="mt-6">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 rounded-full bg-[#222325] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
            >
              <span>DISCOVER PRODUCTS</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="relative h-72 w-full sm:h-88 lg:col-span-7 lg:h-[380px]">
          <Image
            src="/images/bundle-coatings.jpg"
            alt="Shri Hari Enterprises paint, primer, and thinner contractor bundle"
            fill
            className="object-cover object-center lg:object-right"
          />

          {bestDiscount && (
            <div
              className="absolute right-8 top-6 flex size-24 items-center justify-center sm:right-24 sm:top-8 sm:size-28"
              aria-label={`Save up to ${bestDiscount.discount}%`}
            >
              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 size-full drop-shadow-sm"
                aria-hidden="true"
              >
                <polygon
                  points="60,2 69,14 82,6 86,20 101,18 99,33 114,37 106,50 118,60 106,70 114,83 99,87 101,102 86,100 82,114 69,106 60,118 51,106 38,114 34,100 19,102 21,87 6,83 14,70 2,60 14,50 6,37 21,33 19,18 34,20 38,6 51,14"
                  fill="#FDE047"
                  stroke="#111827"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="relative z-10 text-center leading-none text-neutral-950">
                <span className="block text-sm font-black uppercase">SAVE</span>
                <span className="mt-0.5 block text-[10px] font-bold uppercase">
                  UP TO
                </span>
                <span className="block text-xl font-black sm:text-2xl">
                  {bestDiscount.discount}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
