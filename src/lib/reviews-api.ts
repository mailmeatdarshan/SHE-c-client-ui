import { BACKEND_API_URL } from "@/lib/catalog-api";
import type {
  ProductReviewSummaryMap,
  ReviewItem,
  ReviewStats,
  ReviewsListResponse,
} from "@/types/store";

const REVIEWS_BASE_URL = `${BACKEND_API_URL}/api/order/reviews`;

export const EMPTY_REVIEW_STATS: ReviewStats = {
  totalOrders: 0,
  deliveredOrders: 0,
  totalReviews: 0,
  averageRating: 0,
  breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
};

export async function fetchReviewStats(
  productId?: string
): Promise<ReviewStats> {
  const qs = productId ? `?productId=${encodeURIComponent(productId)}` : "";
  try {
    const res = await fetch(`${REVIEWS_BASE_URL}/stats${qs}`, {
      cache: "no-store",
    });
    if (!res.ok) return EMPTY_REVIEW_STATS;
    return (await res.json()) as ReviewStats;
  } catch {
    return EMPTY_REVIEW_STATS;
  }
}

export async function fetchProductReviewSummaries(): Promise<ProductReviewSummaryMap> {
  try {
    const res = await fetch(`${REVIEWS_BASE_URL}/summary-by-product`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      summaries?: ProductReviewSummaryMap;
    };
    return data.summaries ?? {};
  } catch {
    return {};
  }
}

export async function fetchReviews(params?: {
  productId?: string;
  tag?: string | null;
  q?: string;
  sort?: "highest" | "newest";
  page?: number;
  limit?: number;
}): Promise<ReviewsListResponse> {
  const sp = new URLSearchParams();
  if (params?.productId) sp.set("productId", params.productId);
  if (params?.tag) sp.set("tag", params.tag);
  if (params?.q?.trim()) sp.set("q", params.q.trim());
  if (params?.sort) sp.set("sort", params.sort);
  if (params?.page) sp.set("page", String(params.page));
  if (params?.limit) sp.set("limit", String(params.limit));

  const qs = sp.toString();
  try {
    const res = await fetch(`${REVIEWS_BASE_URL}${qs ? `?${qs}` : ""}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        items: [],
        total: 0,
        page: 1,
        limit: params?.limit ?? 10,
        totalPages: 1,
        stats: EMPTY_REVIEW_STATS,
      };
    }
    return (await res.json()) as ReviewsListResponse;
  } catch {
    return {
      items: [],
      total: 0,
      page: 1,
      limit: params?.limit ?? 10,
      totalPages: 1,
      stats: EMPTY_REVIEW_STATS,
    };
  }
}

export interface CreateReviewPayload {
  productId?: string;
  productName?: string;
  author: string;
  location?: string;
  rating: number;
  title: string;
  body: string;
  variantLabel?: string;
  tags?: string[];
  website?: string;
}

export async function submitReview(
  payload: CreateReviewPayload
): Promise<ReviewItem> {
  const res = await fetch(REVIEWS_BASE_URL, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => null)) as {
    item?: ReviewItem;
    message?: string;
    errors?: Array<{ msg?: string }>;
  } | null;

  if (!res.ok || !data?.item) {
    throw new Error(
      data?.errors?.[0]?.msg ||
        data?.message ||
        "Could not submit review right now. Please try again."
    );
  }

  return data.item;
}

export async function markReviewHelpful(
  reviewId: string
): Promise<number | null> {
  try {
    const res = await fetch(
      `${REVIEWS_BASE_URL}/${encodeURIComponent(reviewId)}/helpful`,
      { method: "POST" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { helpfulCount?: number };
    return typeof data.helpfulCount === "number" ? data.helpfulCount : null;
  } catch {
    return null;
  }
}
