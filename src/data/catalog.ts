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
    id: "what-is-stoving",
    question: "What are Nerolac stoving industrial paints used for?",
    answer:
      "Stoving enamels like Stoving Black, Stoving White, and Stoving Lacquer Varnish cure under controlled heat to form a hard, chip-resistant, chemical-resistant finish ideal for metal components, appliances, and OEM parts.",
    ctaLabel: "Read more",
    ctaHref: "#featured-products",
    iconName: "shield",
  },
  {
    id: "thinner-and-primer-ratio",
    question: "How do I pair thinners with paints and lacquers?",
    answer:
      "Match solvent type to your coating: pair Stoving Thinner with stoving enamels, PU Thinner with PU Colors and PU Lacquers, Epoxy Thinner with epoxy systems, and NC Thinner for fast-drying cleaning and NC applications.",
    ctaLabel: "View thinners",
    ctaHref: "/shop",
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
      "PU White and PU Clear Lacquer held up through two harsh summers without yellowing or peeling.",
    image: "/images/story-villa.jpg",
    imageAlt: "Before and after villa exterior facade restoration",
    href: "#reviews",
  },
  {
    id: "apex-metal-works",
    title: "Apex Steel Fabrication",
    quote:
      "Switching our shop floor to Nerolac Stoving Black and Stoving Thinner cut curing downtime significantly.",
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
      { label: "Nerolac Industrial Paints", href: "/shop" },
      { label: "Meena Dyes", href: "/shop" },
      { label: "Industrial Thinners", href: "/shop" },
      { label: "PU Colors", href: "/shop" },
      { label: "STAR Lacquers", href: "/shop" },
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
