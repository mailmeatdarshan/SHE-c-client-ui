import type {
  BackendCategory,
  BackendProduct,
  CategoryItem,
  PaginatedBackendProductsResponse,
  ProductItem,
  ProductPriceOption,
  ProductReviewSummaryMap,
} from "@/types/store";

export const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000";

const CATALOG_BASE_URL = `${BACKEND_API_URL}/api/catalog`;

const CATEGORY_THEMES: ReadonlyArray<{ bgClass: string; image: string }> = [
  { bgClass: "bg-[#BBEFD0]", image: "/images/prod-nerolac-industrial.jpg" },
  { bgClass: "bg-[#FFF3B0]", image: "/images/prod-meena-dyes.jpg" },
  { bgClass: "bg-[#CBE8F6]", image: "/images/prod-she-thinner.jpg" },
  { bgClass: "bg-[#FADBD8]", image: "/images/prod-pu-colors.jpg" },
  { bgClass: "bg-[#FDEBD0]", image: "/images/prod-lacquers.jpg" },
];

function resolveCategoryTheme(
  categoryName: string,
  index: number
): { bgClass: string; image: string } {
  const normalized = categoryName.toLowerCase();
  if (normalized.includes("nerolac") || normalized.includes("industrial")) {
    return CATEGORY_THEMES[0];
  }
  if (normalized.includes("meena") || normalized.includes("dye")) {
    return CATEGORY_THEMES[1];
  }
  if (normalized.includes("thinner")) {
    return CATEGORY_THEMES[2];
  }
  if (normalized.includes("pu color")) {
    return CATEGORY_THEMES[3];
  }
  if (normalized.includes("lacquer") || normalized.includes("varnish")) {
    return CATEGORY_THEMES[4];
  }
  return CATEGORY_THEMES[index % CATEGORY_THEMES.length];
}

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

function extractPriceInfo(product: BackendProduct): {
  price: number;
  packSize: string;
  priceOptions: ProductPriceOption[];
} {
  const groups = Object.values(product.priceConfiguration ?? {});
  const baseGroup = groups.find((g) => g.priceType === "base") ?? groups[0];
  const entries = Object.entries(baseGroup?.availableOptions ?? {}).filter(
    ([, val]) => typeof val === "number" && !Number.isNaN(val)
  );

  if (entries.length === 0) {
    return { price: 0, packSize: "Standard Pack", priceOptions: [] };
  }

  const sorted = [...entries].sort((a, b) => a[1] - b[1]);
  const [packSize, price] = sorted[0];

  return {
    price,
    packSize,
    priceOptions: entries.map(([label, optPrice]) => ({
      label,
      price: optPrice,
    })),
  };
}

export function mapBackendProductToItem(
  product: BackendProduct,
  reviewSummary?: { count: number; averageRating: number }
): ProductItem {
  const { price, packSize, priceOptions } = extractPriceInfo(product);
  const categoryName = product.category?.name ?? "Catalog";
  const count = reviewSummary?.count ?? 0;
  const rating =
    count > 0 ? Math.min(5, Math.max(1, Math.round(reviewSummary?.averageRating ?? 5))) : 0;
  const reviewCount =
    count === 0
      ? "New Arrival"
      : `${count} ${count === 1 ? "review" : "reviews"}`;

  return {
    id: product._id,
    sku: `SHE-${product._id.slice(-4).toUpperCase()}`,
    name: product.name,
    description: product.description,
    category: categoryName.toUpperCase(),
    categorySlug: product.category?._id ?? product.categoryId,
    packSize,
    price,
    priceOptions,
    attributes: product.attributes,
    isBestSeller: false,
    rating,
    reviewCount,
    reviewCountNum: count,
    image: product.image || "/images/prod-nerolac-industrial.jpg",
    imageAlt: product.name,
  };
}

export function mapBackendCategoryToItem(
  category: BackendCategory,
  index: number
): CategoryItem {
  const theme = resolveCategoryTheme(category.name, index);

  return {
    id: category._id,
    title: category.name,
    description:
      category.description ||
      `Explore ${category.name} engineered for reliable industrial and architectural performance.`,
    image: theme.image,
    imageAlt: category.name,
    bgClass: theme.bgClass,
    href: `/shop?category=${category._id}`,
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 3500
): Promise<T | null> {
  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchCatalogCategories(): Promise<CategoryItem[]> {
  const backendCategories = await fetchJsonWithTimeout<BackendCategory[]>(
    `${CATALOG_BASE_URL}/categories`
  );

  if (!backendCategories || !Array.isArray(backendCategories)) {
    return [];
  }

  return backendCategories.map((cat, idx) =>
    mapBackendCategoryToItem(cat, idx)
  );
}

async function fetchReviewSummariesSafe(): Promise<ProductReviewSummaryMap> {
  const data = await fetchJsonWithTimeout<{ summaries?: ProductReviewSummaryMap }>(
    `${BACKEND_API_URL}/api/order/reviews/summary-by-product`,
    2500
  );
  return data?.summaries ?? {};
}

export async function fetchCatalogProducts(params?: {
  q?: string;
  categoryId?: string;
  limit?: number;
}): Promise<ProductItem[]> {
  const searchParams = new URLSearchParams({
    isPublish: "true",
    limit: String(params?.limit ?? 100),
  });

  if (params?.q?.trim()) {
    searchParams.set("q", params.q.trim());
  }
  if (params?.categoryId && OBJECT_ID_REGEX.test(params.categoryId)) {
    searchParams.set("categoryId", params.categoryId);
  }

  const [response, summaries] = await Promise.all([
    fetchJsonWithTimeout<PaginatedBackendProductsResponse>(
      `${CATALOG_BASE_URL}/products?${searchParams.toString()}`
    ),
    fetchReviewSummariesSafe(),
  ]);

  if (!response || !Array.isArray(response.data)) {
    return [];
  }

  return response.data.map((product) =>
    mapBackendProductToItem(product, summaries[product._id])
  );
}

export async function fetchProductById(
  id: string
): Promise<ProductItem | null> {
  if (!OBJECT_ID_REGEX.test(id)) return null;

  const [backendProduct, summaries] = await Promise.all([
    fetchJsonWithTimeout<BackendProduct>(`${CATALOG_BASE_URL}/products/${id}`),
    fetchReviewSummariesSafe(),
  ]);
  if (!backendProduct || !backendProduct._id) return null;

  return mapBackendProductToItem(backendProduct, summaries[backendProduct._id]);
}
