export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  bgClass: string;
  href: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  categorySlug: string;
  packSize: string;
  price: number;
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
  quote: string;
  image: string;
  imageAlt: string;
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
