import { CATEGORIES, FEATURED_PRODUCTS } from "@/data/catalog";
import type {
  BackendCategory,
  BackendProduct,
  CategoryItem,
  PaginatedBackendProductsResponse,
  ProductItem,
  ProductPriceOption,
} from "@/types/store";

export const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000";

const CATALOG_BASE_URL = `${BACKEND_API_URL}/api/catalog`;

const CATEGORY_THEMES: ReadonlyArray<{ bgClass: string; image: string }> = [
  { bgClass: "bg-[#BBEFD0]", image: "/images/prod-sedacryl.jpg" },
  { bgClass: "bg-[#CBE8F6]", image: "/images/prod-thinner.jpg" },
  { bgClass: "bg-[#FFF3B0]", image: "/images/prod-dyes.jpg" },
  { bgClass: "bg-[#FADBD8]", image: "/images/prod-weathershield.jpg" },
];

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

export function mapBackendProductToItem(product: BackendProduct): ProductItem {
  const { price, packSize, priceOptions } = extractPriceInfo(product);
  const categoryName = product.category?.name ?? "Catalog";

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
    rating: 5,
    reviewCount: "New Arrival",
    reviewCountNum: 0,
    image: product.image || "/images/prod-sedacryl.jpg",
    imageAlt: product.name,
  };
}

export function mapBackendCategoryToItem(
  category: BackendCategory,
  index: number
): CategoryItem {
  const theme = CATEGORY_THEMES[index % CATEGORY_THEMES.length];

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

export function mergeCatalogCategories(
  backendCategories: BackendCategory[]
): CategoryItem[] {
  const mappedBackend = backendCategories.map((cat, idx) =>
    mapBackendCategoryToItem(cat, idx)
  );

  const seenTitles = new Set(
    mappedBackend.map((c) => c.title.trim().toLowerCase())
  );

  const remainingDummy = CATEGORIES.filter(
    (c) => !seenTitles.has(c.title.trim().toLowerCase())
  );

  return [...mappedBackend, ...remainingDummy];
}

export function mergeCatalogProducts(
  backendProducts: BackendProduct[]
): ProductItem[] {
  const mappedBackend = backendProducts.map(mapBackendProductToItem);
  const seenIds = new Set(mappedBackend.map((p) => p.id));
  const seenNames = new Set(
    mappedBackend.map((p) => p.name.trim().toLowerCase())
  );

  const remainingDummy = FEATURED_PRODUCTS.filter(
    (p) => !seenIds.has(p.id) && !seenNames.has(p.name.trim().toLowerCase())
  );

  return [...mappedBackend, ...remainingDummy];
}

export async function fetchCatalogCategories(): Promise<CategoryItem[]> {
  const backendCategories = await fetchJsonWithTimeout<BackendCategory[]>(
    `${CATALOG_BASE_URL}/categories`
  );

  if (!backendCategories || !Array.isArray(backendCategories)) {
    return CATEGORIES;
  }

  return mergeCatalogCategories(backendCategories);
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

  const response =
    await fetchJsonWithTimeout<PaginatedBackendProductsResponse>(
      `${CATALOG_BASE_URL}/products?${searchParams.toString()}`
    );

  if (!response || !Array.isArray(response.data)) {
    return FEATURED_PRODUCTS;
  }

  return mergeCatalogProducts(response.data);
}

export async function fetchProductById(
  id: string
): Promise<ProductItem | null> {
  const dummyMatch = FEATURED_PRODUCTS.find((item) => item.id === id);
  if (dummyMatch) return dummyMatch;

  if (!OBJECT_ID_REGEX.test(id)) return null;

  const backendProduct = await fetchJsonWithTimeout<BackendProduct>(
    `${CATALOG_BASE_URL}/products/${id}`
  );
  if (!backendProduct || !backendProduct._id) return null;

  return mapBackendProductToItem(backendProduct);
}
