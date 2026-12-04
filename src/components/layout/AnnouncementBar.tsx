import Link from "next/link";

interface AnnouncementBarProps {
  variant?: "sale" | "shipping";
}

export function AnnouncementBar({ variant = "sale" }: AnnouncementBarProps) {
  const isShipping = variant === "shipping";

  return (
    <div
      className={`w-full px-4 py-2.5 ${
        isShipping
          ? "bg-[#CBE5F6] text-neutral-900"
          : "bg-[#FF4136] text-white"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 text-center text-xs font-medium sm:text-sm">
        <span>
          {isShipping
            ? "Free Shipping on All Bulk & Trade Orders ₹5,000+"
            : "Festive & Bulk Trade Sale — up to 35% off dealer & project orders!"}
        </span>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center rounded bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-85"
        >
          SHOP NOW
        </Link>
      </div>
    </div>
  );
}
