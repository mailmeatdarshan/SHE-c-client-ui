import Link from "next/link";

interface AnnouncementBarProps {
  variant?: "sale" | "shipping";
}

const REPEAT_COUNT = 4;

export function AnnouncementBar({ variant = "sale" }: AnnouncementBarProps) {
  const isShipping = variant === "shipping";

  const announcementText = isShipping
    ? "Free Shipping on All Bulk & Trade Orders ₹5,000+"
    : "Festive & Bulk Trade Sale — up to 35% off dealer & project orders!";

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
