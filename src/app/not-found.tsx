import type { Metadata } from "next";
import Link from "next/link";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";

export const metadata: Metadata = {
  title: "Page not found | Shri Hari Enterprises",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center sm:py-32">
        <svg
          viewBox="0 0 24 24"
          className="size-11 text-amber-500"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
          <path
            d="M12 9.25v4.5M12 17h.01"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
          Page not found
        </h1>

        <p className="mt-5 text-sm text-neutral-600 sm:text-base">
          Something went wrong, but that&rsquo;s okay.
        </p>

        <p className="mt-3 text-sm text-neutral-600 sm:text-base">
          You can go back to the{" "}
          <Link href="/" className="font-medium text-[#18B872] hover:underline">
            homepage
          </Link>
          , or visit our{" "}
          <Link
            href="/help-center"
            className="font-medium text-[#18B872] hover:underline"
          >
            Help Center
          </Link>
          .
        </p>
      </main>

      <NewsletterBanner />
      <SiteFooter />
    </div>
  );
}
