import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { INDUSTRIAL_STORIES } from "@/data/stories";

export const metadata: Metadata = {
  title: "Industrial Case Studies | Shri Hari Enterprises",
  description:
    "Real workshop and industrial applications featuring Nerolac Stoving enamels, Meena Dyes, industrial thinners, PU colors, and STAR lacquers.",
};

export default function StoriesIndexPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <SiteHeader />

      <main className="flex-1">
        <section className="w-full bg-[#F7F7F7] py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#18B872] bg-white px-3.5 py-1 text-xs font-semibold text-[#159D63]">
              <CheckCircle2 className="size-3.5" />
              Field tested
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
              Industrial Coating Stories
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              Real-world fabrication, electrical enclosure, structural steel,
              and woodcraft applications using Shri Hari Enterprises coatings,
              thinners, dyes, and lacquers.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="divide-y divide-neutral-200">
            {INDUSTRIAL_STORIES.map((story) => (
              <article
                key={story.slug}
                className="grid grid-cols-1 items-center gap-6 py-9 first:pt-0 last:pb-0 sm:grid-cols-12"
              >
                <Link
                  href={story.href}
                  className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-neutral-100 sm:col-span-5"
                >
                  <Image
                    src={story.image}
                    alt={story.imageAlt}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {story.isSplitBeforeAfter ? (
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-white">
                      <span>{story.beforeLabel ?? "BEFORE"}</span>
                      <span>{story.afterLabel ?? "AFTER"}</span>
                    </div>
                  ) : (
                    <div className="absolute inset-x-0 bottom-0 flex items-center bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-white">
                      <span>{story.category}</span>
                    </div>
                  )}
                </Link>

                <div className="sm:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    <span>{story.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.readTime}</span>
                  </div>

                  <h2 className="mt-2 text-xl font-extrabold leading-snug text-neutral-900 sm:text-2xl">
                    <Link
                      href={story.href}
                      className="transition-colors hover:text-[#159D63]"
                    >
                      {story.title}: {story.headline.replace(/[“”"]/g, "")}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                    {story.excerpt}
                  </p>

                  <Link
                    href={story.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#159D63] transition-colors hover:text-[#0f7d4e]"
                  >
                    <span>Continue reading</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <NewsletterBanner />
      </main>

      <SiteFooter />
    </div>
  );
}
