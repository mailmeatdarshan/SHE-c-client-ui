import Link from "next/link";

export function AnnouncementBar() {
  return (
    <div className="w-full bg-[#FF4136] text-white px-4 py-2.5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 text-center text-xs sm:text-sm font-medium">
        <span>
          Festive &amp; Bulk Trade Sale — up to 35% off dealer &amp; project orders!
        </span>
        <Link
          href="#featured-products"
          className="inline-flex items-center justify-center rounded bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-85"
        >
          SHOP NOW
        </Link>
      </div>
    </div>
  );
}
