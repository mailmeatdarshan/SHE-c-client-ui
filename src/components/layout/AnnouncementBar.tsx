"use client";

import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

interface AnnouncementBarProps {
  variant?: "sale" | "shipping";
}

export function AnnouncementBar({ variant = "sale" }: AnnouncementBarProps) {
  const isShipping = variant === "shipping";
  const [isPaused, setIsPaused] = useState(false);

  const announcementText = isShipping
    ? "Free Shipping on All Bulk & Trade Orders ₹5,000+"
    : "Festive & Bulk Trade Sale — up to 35% off dealer & project orders!";

  return (
    <div
      className={`she-announcement-bar relative w-full overflow-hidden py-2.5 pr-11 pl-4 ${
        isShipping
          ? "bg-[#CBE5F6] text-neutral-900"
          : "bg-[#FF4136] text-white"
      }`}
    >
      <div
        className="she-announcement-track gap-3 text-center text-xs font-medium sm:text-sm"
        data-running={String(!isPaused)}
      >
        <span>{announcementText}</span>
        <Link
          href="/shop"
          className="inline-flex shrink-0 items-center justify-center rounded bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-85"
        >
          SHOP NOW
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        aria-label={isPaused ? "Play announcement" : "Pause announcement"}
        className={`motion-reduce:hidden absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isShipping
            ? "text-neutral-800 hover:bg-black/10 focus-visible:outline-neutral-900"
            : "text-white/90 hover:bg-black/20 focus-visible:outline-white"
        }`}
      >
        {isPaused ? (
          <Play className="size-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Pause className="size-3.5 fill-current" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
