import type {
  CategoryItem,
  CustomerReview,
  FooterColumn,
  LearnTopic,
  ProductItem,
  SuccessStat,
  SuccessStory,
} from "@/types/store";

export const HERO_DISCOUNT_TIERS = [
  "20L+ order for 15% OFF",
  "50L+ order for 20% OFF",
  "100L+ order for 30% OFF",
  "200L+ drums for 35% OFF",
  "+ Extra 10% OFF on scheduled reorders",
];

export const SHOP_FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "best-sellers", label: "Best Sellers" },
  { id: "industrial-paints", label: "Industrial Paints" },
  { id: "thinners-solvents", label: "Thinners" },
  { id: "dyes-pigments", label: "Dyes & Pigments" },
  { id: "wall-exterior-colors", label: "Exterior & Interior" },
] as const;

export const CATEGORIES: CategoryItem[] = [
  {
    id: "industrial-paints",
    title: "Industrial Paints",
    description:
      "Sedacryl Class A, epoxy, and PU coatings engineered for lasting protection.",
    image: "/images/prod-sedacryl.jpg",
    imageAlt: "Shri Hari Sedacryl Class A industrial paint tin",
    bgClass: "bg-[#BBEFD0]",
    href: "/shop?category=industrial-paints",
  },
  {
    id: "thinners-solvents",
    title: "Thinners & Solvents",
    description:
      "High-purity NC, PU, and epoxy thinners for smooth spray viscosity and gloss.",
    image: "/images/prod-thinner.jpg",
    imageAlt: "Shri Hari Pro PU Thinner 5L industrial can",
    bgClass: "bg-[#CBE8F6]",
    href: "/shop?category=thinners-solvents",
  },
  {
    id: "dyes-pigments",
    title: "Dyes & Pigments",
    description:
      "Concentrated industrial dyes and tinting pastes with consistent batch color.",
    image: "/images/prod-dyes.jpg",
    imageAlt: "Shri Hari concentrated pigment and dye jars",
    bgClass: "bg-[#FFF3B0]",
    href: "/shop?category=dyes-pigments",
  },
  {
    id: "wall-exterior-colors",
    title: "Exterior & Interior",
    description:
      "WeatherShield exteriors and rich matte finishes across 1,240+ custom shades.",
    image: "/images/prod-weathershield.jpg",
    imageAlt: "Shri Hari WeatherShield exterior coating bucket",
    bgClass: "bg-[#FADBD8]",
    href: "/shop?category=wall-exterior-colors",
  },
];

export const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: "sedacryl-class-a",
    sku: "SHE-101",
    name: "Sedacryl Class A Coat",
    category: "INDUSTRIAL PAINTS",
    categorySlug: "industrial-paints",
    packSize: "4L Tin",
    price: 1840,
    isBestSeller: true,
    rating: 5,
    reviewCount: "6,190 reviews",
    reviewCountNum: 6190,
    image: "/images/prod-sedacryl.jpg",
    imageAlt: "Sedacryl Class A Coat 4L Tin",
  },
  {
    id: "weathershield-base-white",
    sku: "SHE-002",
    name: "WeatherShield Base White",
    category: "EXTERIOR COATS",
    categorySlug: "wall-exterior-colors",
    packSize: "4L Bucket",
    price: 2190,
    isBestSeller: true,
    rating: 5,
    reviewCount: "4,657 reviews",
    reviewCountNum: 4657,
    image: "/images/prod-weathershield.jpg",
    imageAlt: "WeatherShield Base White 4L Bucket",
  },
  {
    id: "pro-pu-thinner",
    sku: "SHE-405",
    name: "Pro PU Thinner 5L",
    category: "THINNERS",
    categorySlug: "thinners-solvents",
    packSize: "5L Can",
    price: 931,
    originalPrice: 980,
    discountBadge: "EXTRA 5% OFF",
    isBestSeller: true,
    rating: 5,
    reviewCount: "1,389 reviews",
    reviewCountNum: 1389,
    image: "/images/prod-thinner.jpg",
    imageAlt: "Pro PU Thinner 5L Industrial Can",
  },
  {
    id: "spectrum-reactive-dyes",
    sku: "SHE-612",
    name: "Spectrum Pigment & Dye Set",
    category: "DYES & PIGMENTS",
    categorySlug: "dyes-pigments",
    packSize: "3 x 500g",
    price: 1450,
    isBestSeller: true,
    rating: 5,
    reviewCount: "5,097 reviews",
    reviewCountNum: 5097,
    image: "/images/prod-dyes.jpg",
    imageAlt: "Spectrum Pigment and Dye Set",
  },
  {
    id: "opus-emerald-gloss",
    sku: "SHE-104",
    name: "Opus Emerald Enamel Gloss",
    category: "INDUSTRIAL PAINTS",
    categorySlug: "industrial-paints",
    packSize: "4L Tin",
    price: 2450,
    isBestSeller: true,
    rating: 5,
    reviewCount: "3,910 reviews",
    reviewCountNum: 3910,
    image: "/images/prod-sedacryl.jpg",
    imageAlt: "Opus Emerald Enamel Gloss",
  },
  {
    id: "coral-bloom-matte",
    sku: "SHE-308",
    name: "Coral Bloom Matte Interior",
    category: "WALL COLORS",
    categorySlug: "wall-exterior-colors",
    packSize: "4L Bucket",
    price: 1296,
    originalPrice: 1620,
    discountBadge: "EXTRA 20% OFF",
    rating: 5,
    reviewCount: "2,890 reviews",
    reviewCountNum: 2890,
    image: "/images/prod-weathershield.jpg",
    imageAlt: "Coral Bloom Matte Interior",
  },
  {
    id: "zinc-epoxy-primer",
    sku: "SHE-210",
    name: "Zinc Epoxy Anti-Rust Primer",
    category: "PRIMERS",
    categorySlug: "industrial-paints",
    packSize: "4L Tin",
    price: 1580,
    isBestSeller: true,
    rating: 5,
    reviewCount: "1,920 reviews",
    reviewCountNum: 1920,
    image: "/images/prod-thinner.jpg",
    imageAlt: "Zinc Epoxy Anti-Rust Primer",
  },
  {
    id: "industrial-tint-concentrate",
    sku: "SHE-630",
    name: "Universal Tint Concentrate",
    category: "DYES & PIGMENTS",
    categorySlug: "dyes-pigments",
    packSize: "1L Pack",
    price: 952,
    originalPrice: 1120,
    discountBadge: "EXTRA 15% OFF",
    rating: 5,
    reviewCount: "1,410 reviews",
    reviewCountNum: 1410,
    image: "/images/prod-dyes.jpg",
    imageAlt: "Universal Tint Concentrate",
  },
  {
    id: "nc-lacquer-thinner",
    sku: "SHE-412",
    name: "NC Lacquer Fast-Dry Thinner",
    category: "THINNERS",
    categorySlug: "thinners-solvents",
    packSize: "5L Can",
    price: 891,
    originalPrice: 990,
    discountBadge: "EXTRA 10% OFF",
    rating: 5,
    reviewCount: "948 reviews",
    reviewCountNum: 948,
    image: "/images/prod-thinner.jpg",
    imageAlt: "NC Lacquer Fast-Dry Thinner",
  },
  {
    id: "sun-amber-weathershield",
    sku: "SHE-204",
    name: "Sun Amber WeatherShield Coat",
    category: "EXTERIOR COATS",
    categorySlug: "wall-exterior-colors",
    packSize: "10L Bucket",
    price: 4290,
    isBestSeller: true,
    rating: 5,
    reviewCount: "1,276 reviews",
    reviewCountNum: 1276,
    image: "/images/prod-weathershield.jpg",
    imageAlt: "Sun Amber WeatherShield Coat",
  },
  {
    id: "epoxy-hardener-kit",
    sku: "SHE-518",
    name: "2K Epoxy Floor Hardener Kit",
    category: "INDUSTRIAL PAINTS",
    categorySlug: "industrial-paints",
    packSize: "4L + 1L",
    price: 2890,
    rating: 5,
    reviewCount: "518 reviews",
    reviewCountNum: 518,
    image: "/images/prod-sedacryl.jpg",
    imageAlt: "2K Epoxy Floor Hardener Kit",
  },
  {
    id: "shade-fan-sample-kit",
    sku: "SHE-901",
    name: "Shri Hari Shade Card & Sample Pack",
    category: "SHADE CARDS",
    categorySlug: "dyes-pigments",
    packSize: "1,240 Shades",
    price: 499,
    rating: 5,
    reviewCount: "312 reviews",
    reviewCountNum: 312,
    image: "/images/prod-dyes.jpg",
    imageAlt: "Shri Hari Shade Card and Sample Pack",
  },
];

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: "what-is-sedacryl",
    question: "What makes Sedacryl Class A different?",
    answer:
      "Formulated with high-solids acrylic urethane resin, Sedacryl Class A resists UV chalking, industrial fumes, and heavy monsoon moisture—delivering uniform gloss and protection across metal, concrete, and masonry.",
    ctaLabel: "Read more",
    ctaHref: "#featured-products",
    iconName: "shield",
  },
  {
    id: "thinner-and-primer-ratio",
    question: "How do I pair thinners and primers?",
    answer:
      "Match solvent polarity to your resin system: use SHE Pro PU Thinner at 10–15% by volume for spray-applied polyurethane and Sedacryl coats, and always seal bare steel with Zinc Epoxy Primer prior to topcoating.",
    ctaLabel: "View mixing guide",
    ctaHref: "#featured-products",
    iconName: "layers",
  },
  {
    id: "coverage-estimation",
    question: "How much surface area does 1 liter cover?",
    answer:
      "On primed, smooth substrates, SHE industrial topcoats cover 110–130 sq. ft. per liter per coat. Porous masonry or brushed textures typically require 15–20% additional material for a uniform two-coat build.",
    ctaLabel: "Estimate project volume",
    ctaHref: "#bundles",
    iconName: "calculator",
  },
];

export const SUCCESS_STATS: SuccessStat[] = [
  {
    percentage: "96%",
    description:
      "of contractors report faster drying and fewer recoat cycles with Shri Hari formulations",
  },
  {
    percentage: "84%",
    description:
      "of industrial clients achieve 5+ year corrosion and UV resistance in harsh outdoor conditions",
  },
  {
    percentage: "72%",
    description:
      "reduction in shade-matching waste using SHE calibrated dyes and tinting pastes",
  },
];

export const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: "jaipur-heritage-villa",
    title: "Jaipur Villa Exterior",
    quote:
      "WeatherShield Base White & Tuscan Ochre held up through two harsh summers without a trace of fading.",
    image: "/images/story-villa.jpg",
    imageAlt: "Before and after villa exterior facade restoration",
    href: "#reviews",
  },
  {
    id: "apex-metal-works",
    title: "Apex Steel Fabrication",
    quote:
      "Switching our shop floor to Sedacryl Class A and Zinc Primer cut curing downtime by nearly half.",
    image: "/images/story-industrial.jpg",
    imageAlt: "Before and after industrial steel beam epoxy coating",
    href: "#reviews",
  },
  {
    id: "verma-home-decors",
    title: "Verma Interior Studio",
    quote:
      "Rich pigment density and zero patchiness—our clients notice the smooth finish immediately.",
    image: "/images/story-interior.jpg",
    imageAlt: "Before and after living room matte interior wall",
    href: "#reviews",
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    initials: "RS",
    author: "Ramesh S.",
    product: "Sedacryl Class A Coat",
    quote:
      "Outstanding gloss and coverage—our fabrication units look factory-fresh even after months outdoors.",
    rating: 5,
  },
  {
    id: "rev-2",
    initials: "NG",
    author: "Neha G.",
    product: "WeatherShield Base White",
    quote:
      "Thick, creamy consistency with zero brush marks. Two coats covered a dark exterior wall effortlessly.",
    rating: 5,
  },
  {
    id: "rev-3",
    initials: "VK",
    author: "Vikram K.",
    product: "Pro PU Thinner 5L",
    quote:
      "Clean evaporation and zero blushing in humid weather. Easily the most reliable thinner in our workshop.",
    rating: 5,
  },
  {
    id: "rev-4",
    initials: "PI",
    author: "Pooja I.",
    product: "Spectrum Pigment & Dye Set",
    quote:
      "Batch-to-batch shade accuracy is spot on. Makes custom color matching predictable for large contracts.",
    rating: 5,
  },
  {
    id: "rev-5",
    initials: "AB",
    author: "Arjun B.",
    product: "Opus Emerald Enamel Gloss",
    quote:
      "Hard-wearing finish on railings and machinery doors. Worth every rupee for long-term durability.",
    rating: 5,
  },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "Sedacryl Class A", href: "/shop?category=industrial-paints" },
      { label: "WeatherShield Exterior", href: "/shop?category=wall-exterior-colors" },
      { label: "NC & PU Thinners", href: "/shop?category=thinners-solvents" },
      { label: "Industrial Dyes & Pigments", href: "/shop?category=dyes-pigments" },
      { label: "Anti-Rust Primers", href: "/shop?category=industrial-paints" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Coating Finish Guide", href: "/guides/coating-finishes" },
      { label: "Surface Preparation", href: "/guides/surface-preparation" },
      { label: "Coverage Calculator", href: "/guides/coverage-calculator" },
      { label: "Mixing & Thinner Ratios", href: "/guides/mixing-ratios" },
      { label: "Technical Data Sheets", href: "/guides/technical-data-sheets" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Shade Cards", href: "/#categories" },
      { label: "Project Transformations", href: "/#stories" },
      { label: "Contractor Rewards", href: "/#bundles" },
      { label: "Dealer Locator", href: "/dealer-locator" },
      { label: "Help Center", href: "/help-center" },
      { label: "Bulk Dispatch Policy", href: "/shipping-policy" },
      { label: "Return Policy", href: "/return-policy" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Formulation Lab", href: "/about#mission" },
      { label: "Quality Standards", href: "/about#values" },
      { label: "Careers", href: "/careers" },
      { label: "Client Reviews", href: "/#reviews" },
    ],
  },
  {
    title: "Partner",
    links: [
      { label: "Authorized Dealers", href: "/#bundles" },
      { label: "Wholesale Bulk", href: "/#bundles" },
      { label: "OEM Supply", href: "/oem-supply" },
    ],
  },
];
