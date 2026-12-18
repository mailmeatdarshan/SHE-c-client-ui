import Image from "next/image";
import Link from "next/link";

interface BrandWordmarkProps {
  className?: string;
}

export function BrandWordmark({ className = "text-white" }: BrandWordmarkProps) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-3 transition-opacity hover:opacity-90 ${className}`}
    >
      <Image
        src="/images/shri-hari-emblem.webp"
        alt=""
        width={44}
        height={44}
        priority
        className="size-10 shrink-0 rounded-lg object-cover sm:size-11"
      />
      <span className="text-lg font-extrabold tracking-tight sm:text-xl">
        Shri Hari Enterprises
      </span>
    </Link>
  );
}
