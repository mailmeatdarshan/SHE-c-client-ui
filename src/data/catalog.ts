import type {
  FooterColumn,
  LearnTopic,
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
