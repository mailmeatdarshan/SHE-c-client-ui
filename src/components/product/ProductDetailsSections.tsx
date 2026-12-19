"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Cog,
  Factory,
  Home,
  MessageSquare,
  Paintbrush,
  PenLine,
  Play,
  Plus,
  Search,
  Share2,
  Star,
  Sun,
  ThumbsUp,
} from "lucide-react";
import {
  getFeatureSplits,
  PRESS_QUOTES,
  PRODUCT_FAQS,
  PRODUCT_INGREDIENTS,
  PROJECT_GALLERY_ITEMS,
  REVIEW_FILTER_TAGS,
  WHERE_TO_USE_ITEMS,
} from "@/data/product-details";
import { useCart } from "@/context/cart-context";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import {
  EMPTY_REVIEW_STATS,
  fetchReviews,
  markReviewHelpful,
  submitReview,
} from "@/lib/reviews-api";
import type { ProductItem, ReviewItem, ReviewStats } from "@/types/store";

function getAuthorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UsageIcon({
  name,
}: {
  name: (typeof WHERE_TO_USE_ITEMS)[number]["icon"];
}) {
  switch (name) {
    case "factory":
      return <Factory className="size-7 stroke-[1.5]" />;
    case "sun":
      return <Sun className="size-7 stroke-[1.5]" />;
    case "home":
      return <Home className="size-7 stroke-[1.5]" />;
    case "cog":
      return <Cog className="size-7 stroke-[1.5]" />;
    case "brush":
      return <Paintbrush className="size-7 stroke-[1.5]" />;
  }
}

interface ProductDetailsSectionsProps {
  product: ProductItem;
  relatedProducts?: ProductItem[];
}

export function ProductDetailsSections({
  product,
  relatedProducts = [],
}: ProductDetailsSectionsProps) {
  const { addToCart, lastAddedId } = useCart();

  const [openIngredientId, setOpenIngredientId] = useState(
    PRODUCT_INGREDIENTS[0].id
  );
  const [openFaqId, setOpenFaqId] = useState(PRODUCT_FAQS[0].id);

  const [reviewsTab, setReviewsTab] = useState<"reviews" | "questions">(
    "reviews"
  );
  const [reviewSearch, setReviewSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [reviewSort, setReviewSort] = useState<"highest" | "newest">("highest");
  const [reviewPage, setReviewPage] = useState(1);

  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats>(EMPTY_REVIEW_STATS);
  const [totalPages, setTotalPages] = useState(1);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [helpfulVoted, setHelpfulVoted] = useState<Record<string, boolean>>({});
  const [reloadNonce, setReloadNonce] = useState(0);

  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewLocation, setReviewLocation] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewTags, setReviewTags] = useState<string[]>([]);
  const [reviewHoneypot, setReviewHoneypot] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { data: rtkProductsData } = useGetProductsQuery({ limit: 20 });
  const activeRelated = rtkProductsData?.items ?? relatedProducts;

  const featureSplits = useMemo(() => getFeatureSplits(product), [product]);
  const moreProducts = useMemo(
    () => activeRelated.filter((item) => item.id !== product.id).slice(0, 3),
    [product.id, activeRelated]
  );

  useEffect(() => {
    let active = true;
    fetchReviews({
      productId: product.id,
      tag: activeTag,
      q: reviewSearch,
      sort: reviewSort,
      page: reviewPage,
      limit: 10,
    })
      .then((res) => {
        if (!active) return;
        setReviewsList(res.items);
        setReviewStats(res.stats);
        setTotalPages(res.totalPages);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [product.id, activeTag, reviewSearch, reviewSort, reviewPage, reloadNonce]);

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reviewSubmitting) return;
    setReviewFeedback(null);
    setReviewSubmitting(true);

    try {
      await submitReview({
        productId: product.id,
        productName: product.name,
        author: reviewAuthor.trim(),
        location: reviewLocation.trim() || undefined,
        rating: reviewRating,
        title: reviewTitle.trim(),
        body: reviewBody.trim(),
        variantLabel: product.packSize,
        tags: reviewTags,
        website: reviewHoneypot,
      });

      setReviewAuthor("");
      setReviewLocation("");
      setReviewRating(5);
      setReviewTitle("");
      setReviewBody("");
      setReviewTags([]);
      setReviewFormOpen(false);
      setReviewPage(1);
      setReloadNonce((n) => n + 1);
      setReviewFeedback({
        type: "success",
        text: "Thank you! Your review has been published.",
      });
    } catch (err) {
      setReviewFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not submit review right now.",
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleHelpfulClick = async (reviewId: string) => {
    if (helpfulVoted[reviewId]) return;
    setHelpfulVoted((prev) => ({ ...prev, [reviewId]: true }));
    const nextCount = await markReviewHelpful(reviewId);
    if (typeof nextCount === "number") {
      setReviewsList((prev) =>
        prev.map((item) =>
          item._id === reviewId ? { ...item, helpfulCount: nextCount } : item
        )
      );
    }
  };

  return (
    <div>
      {/* Where To Use */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Where To Use
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {WHERE_TO_USE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center text-center"
            >
              <div className="mb-3 text-neutral-800">
                <UsageIcon name={item.icon} />
              </div>
              <h3 className="text-sm font-bold text-neutral-900">
                {item.title}
              </h3>
              <p className="mt-1 max-w-[165px] text-xs leading-relaxed text-neutral-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Alternating Feature Splits */}
      <section className="w-full overflow-hidden">
        {featureSplits.map((split, index) => {
          const isReversed = index % 2 === 1;
          return (
            <div
              key={split.title}
              className="grid grid-cols-1 items-center md:grid-cols-2"
            >
              <div
                className={`relative h-72 w-full sm:h-96 md:h-[420px] ${
                  isReversed ? "md:order-2" : ""
                }`}
              >
                <Image
                  src={split.image}
                  alt={split.imageAlt}
                  fill
                  className="object-cover"
                />
              </div>
              <div
                className={`px-6 py-12 sm:px-12 lg:px-20 ${
                  isReversed ? "md:order-1" : ""
                }`}
              >
                <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
                  {split.title}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                  {split.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* What's Inside Accordion */}
      <section
        id="whats-inside"
        className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
      >
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            What&apos;s inside?
          </h2>
          <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
            Every resin, pigment, and stabilizer pulls its weight.
          </p>
        </div>

        <div className="mt-8 divide-y divide-neutral-200 border-b border-neutral-200">
          {PRODUCT_INGREDIENTS.map((item) => {
            const isOpen = openIngredientId === item.id;
            return (
              <div key={item.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIngredientId(isOpen ? "" : item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-neutral-900 sm:text-base">
                    {item.name}
                  </span>
                  <span className="shrink-0 text-neutral-700">
                    <Plus
                      className="she-accordion-icon size-4"
                      data-open={String(isOpen)}
                      aria-hidden="true"
                    />
                  </span>
                </button>
                <div
                  className="she-accordion-content"
                  data-open={String(isOpen)}
                  aria-hidden={!isOpen}
                >
                  <div className="she-accordion-inner">
                    <p className="pt-2.5 pr-8 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Industry / Press Reviews */}
      <section className="w-full bg-[#EEF6FB] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl text-center">
          <div className="relative inline-block">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -top-6 select-none text-7xl font-black leading-none text-[#D3E7F5]"
            >
              &ldquo;
            </span>
            <h2 className="relative text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
              Industry reviews
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PRESS_QUOTES.map((entry) => (
              <blockquote key={entry.source} className="px-4">
                <p className="text-sm italic leading-relaxed text-neutral-700">
                  {entry.quote}
                </p>
                <footer className="mt-3 text-xs font-semibold italic text-neutral-800">
                  {entry.source}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Real Projects, Real Results */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          Real Projects, Real Results
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {PROJECT_GALLERY_ITEMS.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-neutral-100"
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25">
                <span className="flex size-9 items-center justify-center rounded-full bg-black/55 text-white">
                  <Play className="size-4 fill-white" />
                </span>
              </div>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 py-2 text-[11px] font-semibold text-white">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* More Products */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          More Products
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-3">
          {moreProducts.map((item) => (
            <article key={item.id} className="flex flex-col">
              <Link
                href={`/products/${item.id}`}
                className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FAF8F4] p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  className="object-contain p-6"
                />
              </Link>

              <h3 className="mt-4 text-base font-extrabold text-neutral-900">
                <Link
                  href={`/products/${item.id}`}
                  className="hover:text-[#159D63]"
                >
                  {item.name}
                </Link>
              </h3>

              <div className="mt-1 flex items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="size-3.5 fill-[#F5C542] text-[#F5C542]"
                    />
                  ))}
                </div>
                <span className="text-[11px] text-neutral-500">
                  {item.reviewCount}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-neutral-500">
                {item.category} · {item.packSize}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <p className="text-xs font-bold text-neutral-900">
                  {item.originalPrice && (
                    <span className="mr-1 text-neutral-400 line-through">
                      ₹{item.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  From ₹{item.price.toLocaleString("en-IN")}
                </p>

                <button
                  type="button"
                  onClick={() => addToCart(item, 1)}
                  className="rounded-full border border-neutral-900 px-3.5 py-1 text-[11px] font-bold text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-white"
                >
                  {lastAddedId === item.id ? "Added ✓" : "Quick Buy"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
          FAQ
        </h2>

        <div className="mt-8 divide-y divide-neutral-200 border-b border-neutral-200">
          {PRODUCT_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-neutral-900 sm:text-base">
                    {faq.question}
                  </span>
                  <span className="shrink-0 text-neutral-700">
                    <Plus
                      className="she-accordion-icon size-4"
                      data-open={String(isOpen)}
                      aria-hidden="true"
                    />
                  </span>
                </button>
                <div
                  className="she-accordion-content"
                  data-open={String(isOpen)}
                  aria-hidden={!isOpen}
                >
                  <div className="she-accordion-inner">
                    <p className="pt-2.5 pr-8 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            Application &amp; Mixing Guides
          </h3>
          <Link
            href="/#learn"
            className="mt-2 inline-flex items-center gap-1.5 border-b border-neutral-800 pb-0.5 text-xs font-semibold text-neutral-800 hover:opacity-75"
          >
            <span>See all</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>

      {/* Customers Love Shri Hari Reviews Hub */}
      <section
        id="product-reviews"
        className="w-full bg-[#FDF7EE] px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <div className="relative inline-block">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-6 select-none text-7xl font-black leading-none text-[#F4E4CD]"
              >
                &ldquo;
              </span>
              <h2 className="relative text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
                Customers love Shri Hari
              </h2>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl font-extrabold text-neutral-900">
                  {reviewStats.totalReviews > 0
                    ? reviewStats.averageRating.toFixed(1)
                    : "0.0"}
                </span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`size-4 ${
                        reviewStats.totalReviews > 0 &&
                        idx < Math.round(reviewStats.averageRating)
                          ? "fill-[#F5C542] text-[#F5C542]"
                          : "text-neutral-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-1 text-xs text-neutral-600">
                {reviewStats.totalReviews > 0
                  ? `Based on ${reviewStats.totalReviews} ${
                      reviewStats.totalReviews === 1 ? "review" : "reviews"
                    }`
                  : "No reviews yet"}
              </p>
            </div>

            <div className="space-y-1.5 md:col-span-4">
              {([5, 4, 3, 2, 1] as const).map((stars) => {
                const count = reviewStats.breakdown[stars] ?? 0;
                const pct =
                  reviewStats.totalReviews > 0
                    ? Math.round((count / reviewStats.totalReviews) * 100)
                    : 0;
                return (
                  <div
                    key={stars}
                    className="flex items-center gap-2 text-[11px] text-neutral-500"
                  >
                    <span className="w-6 text-right font-medium">{stars}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200/80">
                      <div
                        className="h-full rounded-full bg-[#F5C542]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right">({count})</span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-1.5 md:col-span-4">
              {PROJECT_GALLERY_ITEMS.concat(PROJECT_GALLERY_ITEMS.slice(0, 2)).map(
                (item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="relative aspect-square overflow-hidden rounded-xs bg-neutral-200"
                  >
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                )
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs hover:bg-neutral-50"
            >
              <MessageSquare className="size-3.5" />
              <span>Ask a Question</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setReviewsTab("reviews");
                setReviewFeedback(null);
                setReviewFormOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs hover:bg-neutral-50"
            >
              <PenLine className="size-3.5" />
              <span>Write a Review</span>
            </button>
          </div>

          {reviewFormOpen && (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
            >
              <div className="sr-only" aria-hidden="true">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={reviewHoneypot}
                  onChange={(e) => setReviewHoneypot(e.target.value)}
                />
              </div>

              <p className="text-sm font-bold text-neutral-900">
                Write a review for {product.name}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs font-semibold text-neutral-700">
                  Your Rating:
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setReviewRating(starValue)}
                      aria-label={`${starValue} ${
                        starValue === 1 ? "star" : "stars"
                      }`}
                      className="p-0.5"
                    >
                      <Star
                        className={`size-4 ${
                          starValue <= reviewRating
                            ? "fill-[#F5C542] text-[#F5C542]"
                            : "text-neutral-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Your name or business *"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
                />
                <input
                  type="text"
                  maxLength={80}
                  placeholder="City / State (optional)"
                  value={reviewLocation}
                  onChange={(e) => setReviewLocation(e.target.value)}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
                />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Review headline *"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
                />
              </div>

              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={2000}
                placeholder="Share surface type, shade, or coverage feedback (min 10 chars)..."
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
                className="mt-3 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-900"
              />

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-neutral-500">
                  Tags:
                </span>
                {REVIEW_FILTER_TAGS.map((tag) => {
                  const chosen = reviewTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setReviewTags((prev) =>
                          chosen
                            ? prev.filter((item) => item !== tag)
                            : [...prev, tag]
                        )
                      }
                      className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        chosen
                          ? "bg-[#222325] text-white"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewFormOpen(false)}
                  className="rounded-full px-4 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="rounded-full bg-[#18B872] px-5 py-1.5 text-xs font-bold text-white hover:bg-[#149F62] disabled:opacity-60"
                >
                  {reviewSubmitting ? "Submitting..." : "Publish Review"}
                </button>
              </div>
            </form>
          )}

          {reviewFeedback && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-3 text-right text-xs font-semibold ${
                reviewFeedback.type === "success"
                  ? "text-[#159D63]"
                  : "text-red-700"
              }`}
            >
              {reviewFeedback.text}
            </p>
          )}

          {/* Reviews / Questions Tabs */}
          <div className="mt-6 flex items-center gap-6 border-b border-neutral-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setReviewsTab("reviews")}
              className={`pb-2.5 transition-colors ${
                reviewsTab === "reviews"
                  ? "border-b-2 border-neutral-900 text-neutral-900"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              Reviews{" "}
              <span className="ml-1 font-normal text-neutral-500">
                {reviewStats.totalReviews}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setReviewsTab("questions")}
              className={`pb-2.5 transition-colors ${
                reviewsTab === "questions"
                  ? "border-b-2 border-neutral-900 text-neutral-900"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              Questions
            </button>
          </div>

          {/* Search & Sort */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={reviewSearch}
                onChange={(e) => {
                  setReviewSearch(e.target.value);
                  setReviewPage(1);
                }}
                placeholder="Search Reviews"
                className="w-full rounded border border-neutral-200 bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-neutral-400"
              />
            </div>

            <div className="relative inline-flex items-center self-start rounded border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-700">
              <select
                aria-label="Sort reviews"
                value={reviewSort}
                onChange={(e) => {
                  setReviewSort(
                    e.target.value === "newest" ? "newest" : "highest"
                  );
                  setReviewPage(1);
                }}
                className="cursor-pointer appearance-none bg-transparent pr-5 font-medium text-neutral-700 outline-none"
              >
                <option value="highest">Highest Rating</option>
                <option value="newest">Most Recent</option>
              </select>
              <ChevronDown className="pointer-events-none ml-1 size-3.5 text-neutral-400" />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {REVIEW_FILTER_TAGS.map((tag) => {
              const selected = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setActiveTag(selected ? null : tag);
                    setReviewPage(1);
                  }}
                  className={`rounded px-3 py-1 text-[11px] font-medium transition-colors ${
                    selected
                      ? "bg-[#222325] text-white"
                      : "bg-neutral-200/70 text-neutral-700 hover:bg-neutral-200"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Product Reviews */}
          <div className="mt-6 divide-y divide-neutral-200/80">
            {reviewsTab === "questions" ? (
              <div className="py-8 text-center text-xs text-neutral-600">
                Browse our technical{" "}
                <Link href="#faq" className="font-bold underline">
                  FAQ above
                </Link>{" "}
                or send a message on our{" "}
                <Link href="/contact" className="font-bold text-[#159D63] underline">
                  Contact Us
                </Link>{" "}
                page for shade and surface-prep guidance.
              </div>
            ) : reviewsLoading ? (
              <p className="py-8 text-center text-xs text-neutral-500">
                Loading reviews...
              </p>
            ) : reviewsList.length === 0 ? (
              <p className="py-8 text-center text-xs text-neutral-600">
                No reviews yet for this product. Click &ldquo;Write a Review&rdquo;
                above to add the first review.
              </p>
            ) : (
              reviewsList.map((entry) => {
                const formattedDate = new Date(
                  entry.createdAt
                ).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                });
                return (
                  <article key={entry._id} className="py-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full bg-[#222325] text-xs font-bold text-white">
                          {getAuthorInitials(entry.author)}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            {entry.author}
                            {entry.verifiedBuyer && (
                              <span className="ml-1.5 font-semibold text-[#159D63]">
                                Verified Buyer
                              </span>
                            )}
                          </p>
                          {entry.location && (
                            <p className="text-[11px] text-neutral-500">
                              {entry.location}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`size-3.5 ${
                            idx < entry.rating
                              ? "fill-[#F5C542] text-[#F5C542]"
                              : "text-neutral-300"
                          }`}
                        />
                      ))}
                    </div>

                    <h4 className="mt-2 text-sm font-bold text-neutral-900">
                      {entry.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
                      {entry.body}
                    </p>
                    <p className="mt-2 text-[11px] text-neutral-500">
                      {entry.productName}
                      {entry.variantLabel ? ` · ${entry.variantLabel}` : ""}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500">
                      <span className="inline-flex items-center gap-1">
                        <Share2 className="size-3" />
                        Share
                      </span>

                      <div className="flex items-center gap-2.5">
                        <span>Was this helpful?</span>
                        <button
                          type="button"
                          onClick={() => void handleHelpfulClick(entry._id)}
                          disabled={Boolean(helpfulVoted[entry._id])}
                          className="inline-flex items-center gap-1 hover:text-neutral-900 disabled:text-[#159D63]"
                        >
                          <ThumbsUp className="size-3" />
                          <span>{entry.helpfulCount ?? 0}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Pagination (only when multiple pages exist) */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-neutral-500">
              <button
                type="button"
                disabled={reviewPage <= 1}
                onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                className="px-2 py-1 hover:text-neutral-900 disabled:opacity-40"
              >
                &lsaquo;
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const num = idx + 1;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewPage(num)}
                    className={`px-1.5 py-0.5 ${
                      num === reviewPage
                        ? "border-b border-neutral-900 font-bold text-neutral-900"
                        : "hover:text-neutral-900"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={reviewPage >= totalPages}
                onClick={() =>
                  setReviewPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-2 py-1 hover:text-neutral-900 disabled:opacity-40"
              >
                &rsaquo;
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
