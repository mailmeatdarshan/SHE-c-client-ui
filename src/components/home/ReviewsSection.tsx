import { Star } from "lucide-react";
import { CUSTOMER_REVIEWS } from "@/data/catalog";

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8"
    >
      <div className="text-center">
        <div className="inline-flex items-center gap-2">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className="size-4 fill-[#F5C542] text-[#F5C542]"
              />
            ))}
          </div>
          <span className="text-xs font-medium text-neutral-700">
            13,000+ Orders Delivered
          </span>
        </div>

        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
          Clients Love Shri Hari.
        </h2>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-5">
        {CUSTOMER_REVIEWS.map((review) => (
          <article key={review.id} className="flex flex-col">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: review.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="size-3.5 fill-[#F5C542] text-[#F5C542]"
                />
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#222325] text-[11px] font-bold text-white">
                {review.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-neutral-900">
                  {review.author}
                </p>
                <p className="truncate text-[11px] text-neutral-500">
                  {review.product}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-neutral-600">
              {review.quote}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
