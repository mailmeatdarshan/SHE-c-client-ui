"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchPublicPromos,
  getBestFreeShippingOffer,
  getBestPercentageOffer,
  type PublicPromosResponse,
} from "@/lib/promos-api";

interface AnnouncementBarProps {
  variant?: "sale" | "shipping";
}

const REPEAT_COUNT = 4;

export function AnnouncementBar({ variant = "sale" }: AnnouncementBarProps) {
  const isShipping = variant === "shipping";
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

  let announcementText = "Shri Hari Enterprises — Industrial Paints, Thinners, Dyes & Lacquers";
  if (isShipping && bestFreeShip) {
    announcementText =
      bestFreeShip.minOrderValue > 0
        ? `${bestFreeShip.title} · Use code ${bestFreeShip.code}`
        : `${bestFreeShip.title}`;
  } else if (!isShipping && bestDiscount) {
    announcementText = `${bestDiscount.title} — ${bestDiscount.discount}% OFF with code ${bestDiscount.code}`;
  } else if (bestFreeShip) {
    announcementText =
      bestFreeShip.minOrderValue > 0
        ? `${bestFreeShip.title} · Use code ${bestFreeShip.code}`
        : bestFreeShip.title;
  } else if (bestDiscount) {
    announcementText = `${bestDiscount.title} — ${bestDiscount.discount}% OFF with code ${bestDiscount.code}`;
  }

  const renderGroup = (isDuplicate: boolean) => (
    <div
      className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16"
      aria-hidden={isDuplicate || undefined}
    >
      {Array.from({ length: REPEAT_COUNT }).map((_, index) => (
        <div
          key={index}
          className="flex shrink-0 items-center gap-3 text-xs font-medium sm:text-sm"
        >
          <span>{announcementText}</span>
          <Link
            href="/shop"
            tabIndex={isDuplicate ? -1 : undefined}
            className="inline-flex shrink-0 items-center justify-center rounded bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-85"
          >
            SHOP NOW
          </Link>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`she-announcement-bar w-full overflow-hidden py-2.5 ${
        isShipping
          ? "bg-[#CBE5F6] text-neutral-900"
          : "bg-[#FF4136] text-white"
      }`}
    >
      <div className="she-announcement-track">
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}
