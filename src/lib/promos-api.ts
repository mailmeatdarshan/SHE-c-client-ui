import { BACKEND_API_URL } from "@/lib/catalog-api";

export interface PublicPromoOffer {
  title: string;
  code: string;
  type: "percentage" | "free_shipping";
  discount: number;
  minOrderValue: number;
  validUpto: string;
}

export interface PublicPromosResponse {
  offers: PublicPromoOffer[];
  freeShippingThreshold: number | null;
}

const EMPTY_PROMOS: PublicPromosResponse = {
  offers: [],
  freeShippingThreshold: null,
};

let cachedPromos: { data: PublicPromosResponse; expiresAt: number } | null =
  null;
let inflightPromise: Promise<PublicPromosResponse> | null = null;

const CACHE_TTL_MS = 60 * 1000;

/**
 * Fetch active storefront-approved promos from order-service.
 * Results are deduplicated and briefly cached on the client so banners share one call.
 */
export async function fetchPublicPromos(): Promise<PublicPromosResponse> {
  if (
    typeof window !== "undefined" &&
    cachedPromos &&
    cachedPromos.expiresAt > Date.now()
  ) {
    return cachedPromos.data;
  }

  if (typeof window !== "undefined" && inflightPromise) {
    return inflightPromise;
  }

  const run = (async (): Promise<PublicPromosResponse> => {
    try {
      const res = await fetch(`${BACKEND_API_URL}/api/order/coupons/public`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return EMPTY_PROMOS;

      const json = (await res.json()) as Partial<PublicPromosResponse>;
      const data: PublicPromosResponse = {
        offers: Array.isArray(json.offers) ? json.offers : [],
        freeShippingThreshold:
          typeof json.freeShippingThreshold === "number" &&
          Number.isFinite(json.freeShippingThreshold)
            ? json.freeShippingThreshold
            : null,
      };
      if (typeof window !== "undefined") {
        cachedPromos = { data, expiresAt: Date.now() + CACHE_TTL_MS };
      }
      return data;
    } catch {
      return EMPTY_PROMOS;
    } finally {
      if (typeof window !== "undefined") {
        inflightPromise = null;
      }
    }
  })();

  if (typeof window !== "undefined") {
    inflightPromise = run;
  }
  return run;
}

/** Return the highest active storefront percentage offer, if any. */
export function getBestPercentageOffer(
  offers: PublicPromoOffer[]
): PublicPromoOffer | null {
  const percentageOffers = offers.filter(
    (offer) => offer.type === "percentage" && offer.discount > 0
  );
  if (percentageOffers.length === 0) return null;
  return percentageOffers.reduce((best, curr) =>
    curr.discount > best.discount ? curr : best
  );
}

/** Return the lowest-threshold active storefront free-shipping offer, if any. */
export function getBestFreeShippingOffer(
  offers: PublicPromoOffer[]
): PublicPromoOffer | null {
  const shipOffers = offers.filter((offer) => offer.type === "free_shipping");
  if (shipOffers.length === 0) return null;
  return shipOffers.reduce((best, curr) =>
    (curr.minOrderValue ?? 0) < (best.minOrderValue ?? 0) ? curr : best
  );
}
