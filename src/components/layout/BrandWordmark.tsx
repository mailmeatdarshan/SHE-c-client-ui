import Image from "next/image";
import Link from "next/link";

interface BrandWordmarkProps {
  className?: string;
}

export function BrandWordmark({ className = "text-white" }: BrandWordmarkProps) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2.5 transition-opacity hover:opacity-90 ${className}`}
    >
      <Image
        src="/images/shri-hari-emblem.webp"
        alt=""
        width={24}
        height={24}
        priority
        className="size-6 shrink-0 rounded-md object-cover"
      />
      <span className="text-xl font-extrabold tracking-tight">
        Shri Hari Enterprises
      </span>
    </Link>
  );
}
