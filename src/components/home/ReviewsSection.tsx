"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PenLine, Star } from "lucide-react";
import { useGetProductsQuery } from "@/lib/store/services/catalogApi";
import {
  EMPTY_REVIEW_STATS,
  fetchReviews,
  submitReview,
} from "@/lib/reviews-api";
import type { ReviewItem, ReviewStats } from "@/types/store";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { data: catalogData } = useGetProductsQuery({ limit: 50 });
  const products = catalogData?.items ?? [];

  useEffect(() => {
    let active = true;
    fetchReviews({ sort: "newest", limit: 5 })
      .then((res) => {
        if (!active) return;
        setReviews(res.items);
        setStats(res.stats);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFeedback(null);

    const chosenProduct = products.find((p) => p.id === selectedProductId);

    setIsSubmitting(true);
    try {
      const created = await submitReview({
        author: author.trim(),
        location: location.trim() || undefined,
        productId: chosenProduct?.id,
        productName: chosenProduct?.name ?? "Shri Hari Coatings",
        rating,
        title: title.trim(),
        body: body.trim(),
        website,
      });

      setReviews((prev) => [created, ...prev].slice(0, 5));
      setStats((prev) => {
        const base = prev ?? EMPTY_REVIEW_STATS;
        const nextTotal = base.totalReviews + 1;
        const nextSum = base.averageRating * base.totalReviews + rating;
        return {
          ...base,
          totalReviews: nextTotal,
          averageRating: Number((nextSum / nextTotal).toFixed(1)),
          breakdown: {
            ...base.breakdown,
            [rating as 1 | 2 | 3 | 4 | 5]:
              (base.breakdown[rating as 1 | 2 | 3 | 4 | 5] ?? 0) + 1,
          },
        };
      });

      setAuthor("");
      setLocation("");
      setSelectedProductId("");
      setRating(5);
      setTitle("");
      setBody("");
      setFormOpen(false);
      setFeedback({
        type: "success",
        text: "Thank you! Your review has been published.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not publish review right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filledStarsCount =
    stats && stats.totalReviews > 0 ? Math.round(stats.averageRating) : 0;

  let orderLabel = "Verified Orders";
  if (stats) {
    if (stats.deliveredOrders > 0) {
      orderLabel = `${stats.deliveredOrders.toLocaleString("en-IN")} ${
        stats.deliveredOrders === 1 ? "Order" : "Orders"
      } Delivered`;
    } else if (stats.totalOrders > 0) {
      orderLabel = `${stats.totalOrders.toLocaleString("en-IN")} Verified ${
        stats.totalOrders === 1 ? "Order" : "Orders"
      }`;
    } else {
      orderLabel = "Live Verified Orders";
    }
  }

  return (
    <section
      id="reviews"
      className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8"
    >
      <div className="text-center">
        <div className="inline-flex items-center gap-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`size-4 ${
                  idx < filledStarsCount
                    ? "fill-[#F5C542] text-[#F5C542]"
                    : "text-neutral-300"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-neutral-700">
            {orderLabel}
            {stats && stats.totalReviews > 0
              ? ` · ${stats.averageRating.toFixed(1)} (${stats.totalReviews} ${
                  stats.totalReviews === 1 ? "review" : "reviews"
                })`
              : ""}
          </span>
        </div>

        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
          Clients Love Shri Hari.
        </h2>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setFormOpen((prev) => !prev);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider text-neutral-900 transition-colors hover:border-neutral-900"
          >
            <PenLine className="size-3.5" aria-hidden="true" />
            <span>{formOpen ? "Close Review Form" : "Write a Review"}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-5 text-center text-xs font-semibold ${
            feedback.type === "success" ? "text-[#159D63]" : "text-red-700"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-6 max-w-2xl rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 shadow-2xs"
        >
          <div className="sr-only" aria-hidden="true">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <h3 className="text-base font-extrabold text-neutral-900">
            Share your experience with Shri Hari Enterprises
          </h3>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-neutral-700">
              Rating:
            </span>
            <div className="flex items-center gap-1" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  aria-label={`${starValue} ${starValue === 1 ? "star" : "stars"}`}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`size-5 ${
                      starValue <= rating
                        ? "fill-[#F5C542] text-[#F5C542]"
                        : "text-neutral-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="home-review-author"
                className="block text-xs font-semibold text-neutral-700"
              >
                Your Name *
              </label>
              <input
                id="home-review-author"
                type="text"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Rajesh Verma or Verma Infra"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label
                htmlFor="home-review-location"
                className="block text-xs font-semibold text-neutral-700"
              >
                City / State (optional)
              </label>
              <input
                id="home-review-location"
                type="text"
                maxLength={80}
                placeholder="e.g. Jaipur, RJ"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="home-review-product"
                className="block text-xs font-semibold text-neutral-700"
              >
                Product Reviewed
              </label>
              <select
                id="home-review-product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
              >
                <option value="">General / Shri Hari Coatings</option>
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="home-review-title"
                className="block text-xs font-semibold text-neutral-700"
              >
                Review Headline *
              </label>
              <input
                id="home-review-title"
                type="text"
                required
                minLength={2}
                maxLength={120}
                placeholder="Summarize your finish or delivery experience"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="mt-3">
            <label
              htmlFor="home-review-body"
              className="block text-xs font-semibold text-neutral-700"
            >
              Your Review *
            </label>
            <textarea
              id="home-review-body"
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Share details on surface coverage, gloss, color accuracy, or delivery..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-200/70"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#18B872] px-6 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#149F62] disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Publish Review"}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="mt-10 text-center text-xs text-neutral-500">
          Loading verified client reviews...
        </p>
      ) : reviews.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-8 text-center">
          <p className="text-sm font-semibold text-neutral-800">
            No customer reviews yet.
          </p>
          <p className="mt-1.5 text-xs text-neutral-600">
            Tried Shri Hari coatings on your site or project? Click &ldquo;Write
            a Review&rdquo; above to share your feedback.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-5">
          {reviews.map((review) => (
            <article key={review._id} className="flex flex-col">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`size-3.5 ${
                      idx < review.rating
                        ? "fill-[#F5C542] text-[#F5C542]"
                        : "text-neutral-300"
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#222325] text-[11px] font-bold text-white">
                  {getInitials(review.author)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-neutral-900">
                    {review.author}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500">
                    {review.productName}
                    {review.verifiedBuyer ? " · Verified" : ""}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs font-bold text-neutral-900">
                {review.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                {review.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
