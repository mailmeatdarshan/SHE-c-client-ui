export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  bgClass: string;
  href: string;
}

export interface ProductPriceOption {
  label: string;
  price: number;
}

export interface ProductAttributeEntry {
  name: string;
  value: string | number | boolean | string[];
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: string;
  categorySlug: string;
  packSize: string;
  price: number;
  priceOptions?: ProductPriceOption[];
  attributes?: ProductAttributeEntry[];
  selectedColor?: string;
  originalPrice?: number;
  discountBadge?: string;
  isBestSeller?: boolean;
  rating: number;
  reviewCount: string;
  reviewCountNum: number;
  image: string;
  imageAlt: string;
  badgeColor?: string;
}

export interface BackendCategoryPriceConfigItem {
  priceType: "base" | "additional";
  availableOptions: string[];
}

export interface BackendCategoryAttribute {
  name: string;
  widgetType: string;
  defaultValue: string | number | boolean | string[];
  availableOptions?: string[];
  unit?: string;
  isRequired?: boolean;
}

export interface BackendCategory {
  _id: string;
  name: string;
  description?: string;
  priceConfiguration: Record<string, BackendCategoryPriceConfigItem>;
  attributes: BackendCategoryAttribute[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendProductPriceConfigItem {
  priceType: "base" | "additional";
  availableOptions: Record<string, number>;
}

export interface BackendProduct {
  _id: string;
  name: string;
  description: string;
  image: string;
  priceConfiguration: Record<string, BackendProductPriceConfigItem>;
  attributes: ProductAttributeEntry[];
  categoryId: string;
  category?: Pick<
    BackendCategory,
    "_id" | "name" | "attributes" | "priceConfiguration"
  >;
  isPublish: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedBackendProductsResponse {
  data: BackendProduct[];
  total: number;
  pageSize: number;
  currentPage: number;
}

export interface LearnTopic {
  id: string;
  question: string;
  answer: string;
  ctaLabel: string;
  ctaHref: string;
  iconName: "shield" | "layers" | "calculator";
}

export interface SuccessStat {
  percentage: string;
  description: string;
}

export interface SuccessStory {
  id: string;
  title: string;
  category?: string;
  quote: string;
  image: string;
  imageAlt: string;
  isSplitBeforeAfter?: boolean;
  beforeLabel?: string;
  afterLabel?: string;
  href: string;
}

export interface CustomerReview {
  id: string;
  initials: string;
  author: string;
  product: string;
  quote: string;
  rating: number;
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface ProductShade {
  id: string;
  name: string;
  swatchHex: string;
}

export interface ProductPackOption {
  id: string;
  label: string;
  sublabel?: string;
  multiplier: number;
  discountPercent: number;
}

export interface ProductIngredient {
  id: string;
  name: string;
  description: string;
}

export interface ProductFeatureSplit {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ProductFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ReviewItem {
  _id: string;
  productId?: string | null;
  productName: string;
  author: string;
  location?: string;
  rating: number;
  title: string;
  body: string;
  variantLabel?: string;
  tags: string[];
  helpfulCount: number;
  verifiedBuyer: boolean;
  createdAt: string;
}

export interface ReviewStats {
  totalOrders: number;
  deliveredOrders: number;
  totalReviews: number;
  averageRating: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ReviewsListResponse {
  items: ReviewItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: ReviewStats;
}

export type ProductReviewSummaryMap = Record<
  string,
  { count: number; averageRating: number }
>;

export interface ProductReviewEntry {
  id: string;
  author: string;
  initials: string;
  location: string;
  date: string;
  rating: number;
  title: string;
  body: string;
  variantLabel: string;
  tags: string[];
}

