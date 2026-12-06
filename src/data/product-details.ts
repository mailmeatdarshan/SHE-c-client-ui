import type {
  ProductFaqItem,
  ProductFeatureSplit,
  ProductIngredient,
  ProductItem,
  ProductPackOption,
  ProductReviewEntry,
  ProductShade,
} from "@/types/store";

export const PRODUCT_SHADES: ProductShade[] = [
  { id: "pure-ivory", name: "Pure Ivory", swatchHex: "#F5EFE0" },
  { id: "salted-sand", name: "Sandstone Ochre", swatchHex: "#E3B87D" },
  { id: "terracotta-rust", name: "Terracotta Rust", swatchHex: "#C95D3A" },
  { id: "sky-teal", name: "Sky Teal", swatchHex: "#4D9FB0" },
  { id: "emerald-gloss", name: "Emerald Gloss", swatchHex: "#158059" },
  { id: "slate-charcoal", name: "Slate Charcoal", swatchHex: "#3E4246" },
];

export const PRODUCT_PACK_OPTIONS: ProductPackOption[] = [
  { id: "pack-1", label: "1 Pack", multiplier: 1, discountPercent: 0 },
  {
    id: "pack-2",
    label: "2 Packs",
    sublabel: "Up to 15% off",
    multiplier: 2,
    discountPercent: 15,
  },
  {
    id: "pack-3",
    label: "3 Packs",
    sublabel: "Up to 20% off",
    multiplier: 3,
    discountPercent: 20,
  },
];

export const WHERE_TO_USE_ITEMS = [
  {
    id: "steel",
    title: "Structural Steel",
    description: "Shields beams, gates, and trusses from rust.",
    icon: "factory" as const,
  },
  {
    id: "exterior",
    title: "Exterior Facades",
    description: "Withstands harsh UV rays and heavy monsoon rain.",
    icon: "sun" as const,
  },
  {
    id: "interior",
    title: "Interior Walls",
    description: "Washable matte & satin architectural richness.",
    icon: "home" as const,
  },
  {
    id: "machinery",
    title: "Machinery & OEM",
    description: "Chemical, oil, and abrasion-resistant film.",
    icon: "cog" as const,
  },
  {
    id: "wood",
    title: "Wood & Trim",
    description: "Smooth self-leveling coat with fast dust-free dry.",
    icon: "brush" as const,
  },
];

export const PRODUCT_INGREDIENTS: ProductIngredient[] = [
  {
    id: "acrylic-urethane",
    name: "High-Solids Acrylic Urethane Resin",
    description:
      "Forms a cross-linked protective barrier that resists UV chalking, industrial fumes, salt spray, and heavy scrubbing without losing surface sheen.",
  },
  {
    id: "titanium-dioxide",
    name: "Rutile Titanium Dioxide",
    description:
      "Provides superior hiding power, high opacity, and bright reflectivity so two coats achieve uniform coverage even over dark substrates.",
  },
  {
    id: "uv-stabilizers",
    name: "UV & Weathering Stabilizers",
    description:
      "Hindered-amine light stabilizers prevent color fade, yellowing, and micro-cracking across extreme Indian summer and monsoon cycles.",
  },
  {
    id: "anti-corrosive-additives",
    name: "Zinc-Phosphate Anti-Corrosive System",
    description:
      "Active corrosion-inhibiting pigments bond tightly to primed metal surfaces to stop under-film oxidation and rust creep.",
  },
];

export const PRESS_QUOTES = [
  {
    quote:
      "“Shri Hari’s Sedacryl Class A delivers the kind of film hardness and batch-to-batch shade accuracy rarely seen outside OEM factory lines.”",
    source: "- BuildTech India",
  },
  {
    quote:
      "“With low-odor high-solids chemistry and seamless PU thinner compatibility, contractors finish multi-coat jobs in nearly half the curing window.”",
    source: "- Coatings & Finishes Review",
  },
  {
    quote:
      "“From Rajasthan heat to coastal humidity, SHE exterior and metal coatings maintain true pigment depth without chalking.”",
    source: "- Architectural Specifier Digest",
  },
];

export const PROJECT_GALLERY_ITEMS = [
  {
    id: "proj-1",
    image: "/images/story-villa.jpg",
    alt: "Villa exterior before and after coating",
    label: "Jaipur Facade",
  },
  {
    id: "proj-2",
    image: "/images/story-industrial.jpg",
    alt: "Structural steel beam epoxy coating",
    label: "Steel Plant",
  },
  {
    id: "proj-3",
    image: "/images/story-interior.jpg",
    alt: "Interior living room matte finish",
    label: "Living Space",
  },
  {
    id: "proj-4",
    image: "/images/she-showcase.jpg",
    alt: "Sedacryl Class A open tins in vibrant orange and teal",
    label: "Custom Shades",
  },
  {
    id: "proj-5",
    image: "/images/learn-flatlay.jpg",
    alt: "Pigment matching and color swatch fan deck",
    label: "Shade Lab",
  },
  {
    id: "proj-6",
    image: "/images/bundle-coatings.jpg",
    alt: "Complete contractor primer and topcoat kit",
    label: "Site Kit",
  },
];

export const PRODUCT_FAQS: ProductFaqItem[] = [
  {
    id: "faq-coverage",
    question: "What coverage does one liter of Shri Hari coating provide?",
    answer:
      "On properly primed, smooth surfaces, our topcoats cover approximately 110–130 sq. ft. per liter per coat. Porous masonry or brushed steel may require 15% extra volume.",
  },
  {
    id: "faq-thinner",
    question: "Which thinner should I pair with this product?",
    answer:
      "For Sedacryl Class A and polyurethane enamels, use SHE Pro PU Thinner at 10–15% by volume for spray application and 5–8% for brush or roller coats.",
  },
  {
    id: "faq-drying",
    question: "How long does it take to touch-dry and recoat?",
    answer:
      "At 25–30°C and normal humidity, surfaces are dust-free in 30–45 minutes, touch-dry in 2 hours, and ready for recoating after 4–6 hours.",
  },
  {
    id: "faq-primer",
    question: "Do I need an anti-rust or masonry primer beforehand?",
    answer:
      "Yes—apply one coat of SHE Zinc Epoxy Anti-Rust Primer on bare steel or galvanized metal, and an alkali-resistant exterior primer on fresh cement plaster before topcoating.",
  },
  {
    id: "faq-bulk",
    question: "Can dealers and contractors order custom tinted batches?",
    answer:
      "Yes. Orders of 20L+ qualify for automated bulk discounts and calibrated batch tinting across 1,240+ industrial and architectural shades.",
  },
];

export const PRODUCT_REVIEW_ENTRIES: ProductReviewEntry[] = [
  {
    id: "r-1",
    author: "Cindy B.",
    initials: "CB",
    location: "Jaipur, RJ",
    date: "11/24/2026",
    rating: 5,
    title: "Zero brush marks and rock-solid exterior gloss!",
    body: "We coated 4,000 sq. ft. of steel railings and facade trim using Sedacryl Class A with Pro PU Thinner. It leveled out effortlessly, dried ahead of schedule, and even after heavy rain the finish looks freshly sprayed.",
    variantLabel: "4L Tin · Emerald Gloss",
    tags: ["Exterior", "Gloss", "Coverage"],
  },
  {
    id: "r-2",
    author: "Rajesh K.",
    initials: "RK",
    location: "Kota, RJ",
    date: "11/18/2026",
    rating: 5,
    title: "Best batch consistency for fabrication workshops",
    body: "Used this across two consecutive warehouse builds three months apart—the Sky Teal shade matched identically without any color shift. Coverage per liter beat our previous brand by almost 15%.",
    variantLabel: "2 Packs (8L) · Sky Teal",
    tags: ["Steel", "Coverage", "Thinner"],
  },
  {
    id: "r-3",
    author: "Neha V.",
    initials: "NV",
    location: "Delhi, DL",
    date: "11/09/2026",
    rating: 5,
    title: "Rich pigment opacity in just two coats",
    body: "We repainted a dark weathered living wall into Terracotta Rust and were worried about bleed-through. Two coats over SHE primer covered cleanly with a smooth velvety finish.",
    variantLabel: "4L Tin · Terracotta Rust",
    tags: ["Primer", "Coverage", "Exterior"],
  },
  {
    id: "r-4",
    author: "Vikram S.",
    initials: "VS",
    location: "Udaipur, RJ",
    date: "10/29/2026",
    rating: 4,
    title: "Fast dispatch and sturdy industrial packaging",
    body: "Ordered 3 packs on the scheduled contractor plan—saved 20% and every tin arrived sealed with zero denting. Slightly thicker out of the tin so thinning 10% for HVLP spray works best.",
    variantLabel: "3 Packs (12L) · Pure Ivory",
    tags: ["Thinner", "Steel", "Gloss"],
  },
];

export const REVIEW_FILTER_TAGS = [
  "Exterior",
  "Gloss",
  "Steel",
  "Coverage",
  "Thinner",
  "Primer",
];

export function getProductOverview(product: ProductItem): string {
  if (product.description?.trim()) {
    return product.description;
  }
  switch (product.categorySlug) {
    case "thinners-solvents":
      return `Engineered for clean evaporation and pinpoint spray atomization. ${product.name} prevents blushing in humid weather while unlocking smooth leveling, maximum gloss development, and reliable curing across industrial and automotive workshops.`;
    case "dyes-pigments":
      return `Ultra-concentrated dispersion strength with strict batch-to-batch color accuracy. ${product.name} delivers vibrant, UV-stable tinting across architectural emulsions, industrial enamels, and custom dealer color banks.`;
    case "wall-exterior-colors":
      return `Weather-tested high-opacity acrylic protection built for harsh sun and monsoon cycles. ${product.name} creates a breathable, dirt-resistant film that preserves rich shade depth without chalking or peeling.`;
    default:
      return `Heavy-duty surface protection formulated for metal, masonry, and OEM finishes. ${product.name} combines high-solids acrylic urethane resin with anti-corrosive stabilizers for rapid drying, crisp gloss retention, and multi-year durability.`;
  }
}

export function getFeatureSplits(product: ProductItem): ProductFeatureSplit[] {
  return [
    {
      title: "Stronger Protection, Longer Life",
      description: `${product.name} forms a dense cross-linked barrier that shields steel, concrete, and architectural facades from moisture, abrasion, and daily wear.`,
      image: "/images/feat-yellow.jpg",
      imageAlt: `${product.name} tin with painted glossy metal sample`,
    },
    {
      title: "True Color Depth Under Harsh Sun",
      description:
        "Want rich shades that won't chalk or fade after one monsoon? Our UV-stabilized pigments lock in uniform color accuracy across every batch.",
      image: "/images/feat-pink.jpg",
      imageAlt: "Shri Hari Coral Bloom coating and architectural color swatches",
    },
    {
      title: "Easy Mixing & Smooth Leveling",
      description:
        "Precision viscosity pairs effortlessly with SHE Pro PU Thinner for brush, roller, or HVLP spray application with zero lap marks.",
      image: "/images/she-showcase.jpg",
      imageAlt: "Shri Hari Sedacryl Class A open coating tins and finish colors",
    },
  ];
}
