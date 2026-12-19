import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import {
  StoryDisclaimer,
  StoryShareBar,
} from "@/components/stories/StoryArticleActions";
import { getStoryBySlug, INDUSTRIAL_STORIES } from "@/data/stories";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return INDUSTRIAL_STORIES.map((story) => ({
    slug: story.slug,
  }));
}

export async function generateMetadata({
  params,
}: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) {
    return {
      title: "Story Not Found | Shri Hari Enterprises",
    };
  }
  return {
    title: `${story.title} — Industrial Case Study | Shri Hari Enterprises`,
    description: story.excerpt,
  };
}

export default async function StoryDetailPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  const relatedStories = INDUSTRIAL_STORIES.filter(
    (item) => item.slug !== story.slug
  );

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <SiteHeader />

      <main className="flex-1">
        {/* Clean editorial hero band matching reference layout */}
        <section className="w-full bg-[#F7F7F7] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-neutral-600"
            >
              <Link href="/stories" className="hover:text-neutral-900">
                Stories
              </Link>
              <span aria-hidden="true">»</span>
              <Link href="/stories" className="hover:text-neutral-900">
                {story.category}
              </Link>
              <span aria-hidden="true">»</span>
              <span className="font-medium text-neutral-900">
                {story.title}
              </span>
            </nav>

            <div className="mt-7 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#18B872] bg-white px-3.5 py-1 text-xs font-semibold text-[#159D63]">
                <CheckCircle2 className="size-3.5" />
                {story.badge}
              </span>
            </div>

            <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-[1.15] tracking-tight text-neutral-900 sm:text-4xl lg:text-[42px]">
              {story.headline}
            </h1>

            <p className="mt-5 text-xs text-neutral-600 sm:text-sm">
              Written by{" "}
              <span className="font-medium text-neutral-900 underline decoration-neutral-400 underline-offset-2">
                {story.author}
              </span>{" "}
              on {story.publishedDate} · {story.readTime}
            </p>

            <StoryDisclaimer text={story.disclaimer} />
          </div>
        </section>

        {/* Centered narrow editorial article body */}
        <article className="mx-auto max-w-[680px] px-4 py-12 sm:px-6 sm:py-14">
          <div className="space-y-5 text-[15px] leading-[1.8] text-neutral-800 sm:text-[16px]">
            {story.intro.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Before / After visual proof */}
          <figure className="my-10 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={story.image}
                alt={story.imageAlt}
                fill
                priority
                className="object-cover"
              />
              {story.isSplitBeforeAfter && (
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-5 py-3 text-[11px] font-bold uppercase tracking-widest text-white">
                  <span>{story.beforeLabel ?? "BEFORE"}</span>
                  <span>{story.afterLabel ?? "AFTER"}</span>
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3 text-center text-xs leading-relaxed text-neutral-600">
              {story.imageCaption}
            </figcaption>
          </figure>

          {/* Key specs strip */}
          <div className="my-8 grid grid-cols-1 gap-3 rounded-xl bg-[#F7F7F7] p-5 sm:grid-cols-3">
            {story.metrics.map((metric) => (
              <div key={metric.label} className="text-center sm:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  {metric.label}
                </p>
                <p className="mt-1 text-sm font-extrabold text-neutral-900">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          {/* Article sections with pull-quote callouts */}
          <div className="space-y-10">
            {story.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900">
                  {section.heading}
                </h2>

                <div className="mt-4 space-y-5 text-[15px] leading-[1.8] text-neutral-800 sm:text-[16px]">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}
                </div>

                {section.pullQuote && (
                  <blockquote className="relative my-9 px-8 py-4 sm:px-12">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-0 select-none font-serif text-5xl leading-none text-neutral-300"
                    >
                      &ldquo;
                    </span>
                    <p className="text-xl font-extrabold italic leading-snug tracking-tight text-neutral-900 sm:text-[23px]">
                      {section.pullQuote}
                    </p>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 select-none font-serif text-5xl leading-none text-neutral-300"
                    >
                      &rdquo;
                    </span>
                  </blockquote>
                )}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2.5 pl-1">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-[15px] leading-relaxed text-neutral-800"
                      >
                        <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#18B872]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Products used CTA strip */}
          <div className="mt-10 rounded-xl border border-neutral-200 bg-[#FBFBFB] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500">
              Products Used in This System
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {story.productsUsed.map((productName) => (
                <Link
                  key={productName}
                  href="/shop"
                  className="inline-flex items-center rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-900 transition-colors hover:border-[#18B872] hover:text-[#159D63]"
                >
                  {productName}
                </Link>
              ))}
            </div>
            <div className="mt-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#159D63] transition-colors hover:text-[#0f7d4e]"
              >
                <span>Shop industrial coatings</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Share row */}
          <StoryShareBar
            title={`${story.title}: ${story.headline}`}
            slug={story.slug}
          />

          {/* WHAT TO READ NEXT */}
          <section className="mt-14 border-t border-neutral-200 pt-10">
            <h2 className="text-lg font-extrabold uppercase tracking-wide text-neutral-900 sm:text-xl">
              What to Read Next
            </h2>

            <div className="mt-6 divide-y divide-neutral-200">
              {relatedStories.map((next) => (
                <article
                  key={next.slug}
                  className="grid grid-cols-1 items-start gap-5 py-6 first:pt-0 sm:grid-cols-12"
                >
                  <Link
                    href={next.href}
                    className="group relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-neutral-100 sm:col-span-4"
                  >
                    <Image
                      src={next.image}
                      alt={next.imageAlt}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <div className="sm:col-span-8">
                    <h3 className="text-base font-extrabold leading-snug text-neutral-900 sm:text-[17px]">
                      <Link
                        href={next.href}
                        className="transition-colors hover:text-[#159D63]"
                      >
                        {next.title}: {next.headline.replace(/[“”"]/g, "")}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
                      {next.excerpt}
                    </p>
                    <Link
                      href={next.href}
                      className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#159D63] transition-colors hover:text-[#0f7d4e]"
                    >
                      <span>Continue reading</span>
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </article>

        <NewsletterBanner />
      </main>

      <SiteFooter />
    </div>
  );
}
