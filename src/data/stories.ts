export interface StorySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  pullQuote?: string;
}

export interface StoryArticle {
  id: string;
  slug: string;
  /** Short title shown on homepage story cards */
  title: string;
  /** Full editorial headline shown on the article detail page */
  headline: string;
  category: string;
  badge: string;
  author: string;
  publishedDate: string;
  readTime: string;
  /** Short quote shown on homepage story cards */
  quote: string;
  /** Short summary shown on /stories and "What to Read Next" */
  excerpt: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  isSplitBeforeAfter: boolean;
  beforeLabel?: string;
  afterLabel?: string;
  productsUsed: string[];
  metrics: { label: string; value: string }[];
  intro: string[];
  sections: StorySection[];
  disclaimer: string;
  href: string;
}

export const INDUSTRIAL_STORIES: StoryArticle[] = [
  {
    id: "kaveri-switchgear-enclosures",
    slug: "kaveri-switchgear-enclosures",
    title: "Kaveri Switchgear & OEM",
    headline:
      "“Switching to Nerolac Stoving White cut our steel curing rejects down to near zero.”",
    category: "Stoving Enamels",
    badge: "Field tested",
    author: "SHE Technical Desk",
    publishedDate: "November 18, 2026",
    readTime: "4 min read",
    quote:
      "Nerolac Stoving White with matched Stoving Thinner gave our steel assemblies uniform gloss and zero chipping during handling.",
    excerpt:
      "How a metal fabrication and OEM unit eliminated orange peel, soft film edges, and assembly scratches across daily stoving-bake batches.",
    image: "/images/about-applicator-finish.jpg",
    imageAlt:
      "Technician in respirator spray-coating a structural steel beam with crisp Nerolac Stoving White industrial enamel",
    imageCaption:
      "Spray application of Nerolac Stoving White thinned with SHE Stoving Thinner onto prepared bare mild steel.",
    isSplitBeforeAfter: false,
    productsUsed: ["Stoving White", "Stoving Black", "Stoving Thinner"],
    metrics: [
      { label: "Cure Cycle", value: "120°C / 30 min" },
      { label: "Finish System", value: "2-Coat Enamel" },
      { label: "Primary Substrate", value: "CRCA & Mild Steel" },
    ],
    intro: [
      "Kaveri Switchgear manufactures steel frames, pump housings, and floor-standing electrical distribution cabinets for workshops and industrial plants. Their biggest production bottleneck wasn’t bending or welding—it was finishing.",
      "With their previous general-purpose enamel and mismatched solvent, parts routinely came out of the baking oven with slight pinholing near weld seams and tacky corners that scuffed during mounting.",
      "Every rejected assembly had to be sanded back, degreased, and re-sprayed—holding up complete dispatch pallets.",
    ],
    sections: [
      {
        heading: "Diagnosing the Finish Bottleneck",
        paragraphs: [
          "During a shop-floor walkthrough, the finishing team traced two root issues back to chemistry rather than spray gun technique. First, the thinner evaporated too quickly in warm afternoon shifts, leaving micro-textured dry spray along vertical edges. Second, lower-solids enamel required heavy wet passes to hit uniform hiding.",
          "Switching to Nerolac Stoving White paired strictly with Stoving Thinner stabilized both viscosity and flash-off time across morning and evening shifts.",
        ],
        pullQuote:
          "The parts leave the oven hard enough to handle without slow curing delays backing up assembly.",
      },
      {
        heading: "The New Spray-to-Bake Workflow",
        paragraphs: [
          "Once degreased and primed steel assemblies reached the booth, the line standardized on a clean, repeatable dilution and bake schedule so every operator pulled the same film build.",
        ],
        bullets: [
          "Pre-treatment wipe-down to remove cutting oil and fine grinding dust before priming.",
          "Controlled viscosity reduction using dedicated Stoving Thinner—zero off-spec solvents.",
          "10-minute ambient flash-off followed by a uniform 120°C stoving bake for cross-linked hardness.",
          "Post-bake edge inspection on welds, louvers, and mounting brackets before packing.",
        ],
      },
      {
        heading: "Measured Impact on the Assembly Line",
        paragraphs: [
          "Within the first month of bulk supply, Kaveri’s team noticed far fewer touch-up passes around screw bosses and sharp flanges. Film depth stayed consistent across panels and frames coated on different days.",
          "For OEM fabricators running tight dispatch schedules, pairing the right stoving enamel with its matched thinner turned out to be the simplest upgrade with the fastest payback.",
        ],
      },
    ],
    disclaimer:
      "Case study observations reflect workshop finishing conditions on properly degreased and primed steel. Cure times, dry film thickness, and coverage depend on oven calibration, spray tip size, and ambient humidity.",
    href: "/stories/kaveri-switchgear-enclosures",
  },
  {
    id: "apex-steel-fabrication",
    slug: "apex-steel-fabrication",
    title: "Apex Steel Fabrication",
    headline:
      "“Our structural steel beams stopped flashing rust before they even left the yard.”",
    category: "Structural Coatings",
    badge: "Field tested",
    author: "SHE Technical Desk",
    publishedDate: "October 29, 2026",
    readTime: "5 min read",
    quote:
      "Matched Epoxy Thinner and high-build industrial topcoats locked out moisture on heavy I-beams and cut yard recoat downtime.",
    excerpt:
      "How a heavy fabrication shop upgraded surface prep, thinning ratios, and protective barrier coats to handle monsoon yard storage.",
    image: "/images/story-industrial.jpg",
    imageAlt:
      "Before and after comparison of a corroded structural steel I-beam coated with protective green industrial enamel",
    imageCaption:
      "Unprotected rusted steel I-beam (left) vs. cleaned, primed, and sealed structural beam using SHE Epoxy Thinner and industrial topcoat (right).",
    isSplitBeforeAfter: true,
    beforeLabel: "BEFORE",
    afterLabel: "AFTER",
    productsUsed: ["Epoxy Thinner", "Stoving Lacquer Varnish", "PU Black"],
    metrics: [
      { label: "Application", value: "Airless / HVLP" },
      { label: "Thinner Pairing", value: "Epoxy Thinner" },
      { label: "Primary Substrate", value: "MS I-Beams & Trusses" },
    ],
    intro: [
      "Structural steel rarely moves straight from fabrication bay to final erection indoors. At Apex Steel Fabrication, welded I-beams, gusset plates, and truss sections regularly sit in open yards through heat, dust, and sudden rain showers.",
      "Their team kept running into the same costly headache: fast under-film oxidation showing up around bolted flange joints and sharp edges just weeks after priming.",
      "When coatings fail in the yard, contractors don’t just lose paint—they lose crane hours, labor, and client confidence.",
    ],
    sections: [
      {
        heading: "Why Flange Joints Fail First",
        paragraphs: [
          "Inspection of stored beams showed coating thickness dropping sharply over bolt heads, bracket welds, and rolled edges. When an incompatible general thinner was used to stretch the paint, the film flashed off unevenly and left microscopic pinholes where humidity crept straight to bare mild steel.",
          "Apex shifted to SHE Epoxy Thinner for clean resin compatibility, proper flow-out across weld beads, and stronger wet-edge leveling around gusset corners.",
        ],
        pullQuote:
          "Proper solvent compatibility sealed the bolted joints that used to streak rust after every single rain.",
      },
      {
        heading: "Standardizing Prep and Film Build",
        paragraphs: [
          "Instead of rushing single heavy coats onto mill-scale steel, the shop adopted a disciplined three-step coating sequence for every girder leaving the welding jig.",
        ],
        bullets: [
          "Mechanical wire-brushing and blast prep to remove loose scale and rust pockets.",
          "Stripe-coating all welds, bolt flanges, and sharp edges before spraying full web faces.",
          "Thinning strictly to spray viscosity with Epoxy Thinner to preserve full resin solids.",
          "Protective clear or dark PU/enamel topcoat options where extra UV and abrasion resistance are required.",
        ],
      },
      {
        heading: "Cleaner Dispatch & Longer Service Life",
        paragraphs: [
          "Beams stored outside now keep a tight, glossy, moisture-resistant skin from dispatch flatbed through on-site rigging. Site engineers also spend far less time doing field touch-ups after bolt-up.",
          "By ordering calibrated thinner and industrial coatings from a single batch-consistent supplier, Apex reduced yard rework and kept heavy fabrication schedules predictable.",
        ],
      },
    ],
    disclaimer:
      "Actual corrosion protection lifespan depends on abrasive prep grade, primer selection, bolt-edge stripe coating, dry film thickness, and local environmental exposure (coastal, industrial, or inland).",
    href: "/stories/apex-steel-fabrication",
  },
  {
    id: "shree-ganesh-woodcraft",
    slug: "shree-ganesh-woodcraft",
    title: "Shree Ganesh Finishing Lab",
    headline:
      "“Crystal-clear lacquer and rich Meena Dye depth, batch after batch.”",
    category: "Dyes & PU Lacquers",
    badge: "Field tested",
    author: "SHE Technical Desk",
    publishedDate: "October 11, 2026",
    readTime: "4 min read",
    quote:
      "Blending Meena Dyes with PU Thinner and finishing with PU Clear Lacquer eliminated humid-weather blushing across our production line.",
    excerpt:
      "How a commercial finishing workshop solved uneven stain absorption and milky clear-coat blushing using Meena Dyes, PU Thinner, and PU Lacquers.",
    image: "/images/about-lab-pour.jpg",
    imageAlt:
      "Coatings technician pouring rich golden amber clear industrial lacquer resin into a stainless mixing cup beside matte black coating tins",
    imageCaption:
      "Calibrated resin batching with STAR Stoving Clear Varnish, PU Clear Lacquer, and Meena Dye concentrates before spraying.",
    isSplitBeforeAfter: false,
    productsUsed: ["Meena Dye", "PU Clear Lacquer", "PU Matt Lacquer", "PU Thinner"],
    metrics: [
      { label: "Topcoat System", value: "PU Clear / Matt" },
      { label: "Shade Source", value: "Meena Dyes" },
      { label: "Primary Substrate", value: "Timber, Metal & Fixtures" },
    ],
    intro: [
      "Commercial finishing shops live and die by clarity and shade repeatability. When a client orders forty fixtures or timber panels, piece number forty has to carry the exact same rich amber depth and sheen as piece number one.",
      "Shree Ganesh Finishing Lab struggled with patchy dye uptake—and during monsoon humidity, fast-flashing thinners turned their clear varnish and lacquer milky right on the bench.",
      "They needed a dependable industrial tint-and-lacquer stack that stayed crystal clear and held strong surface hardness.",
    ],
    sections: [
      {
        heading: "Stopping Cloudiness and Patchy Tones",
        paragraphs: [
          "Poorly matched thinners cool the surface too rapidly as they evaporate, trapping ambient moisture inside the wet film and causing blushing. By moving to SHE PU Thinner, the booth maintained a smoother evaporation curve that leveled out cleanly without fogging.",
          "Pairing high-strength Meena Dyes directly into the system also eliminated dusty pigment settling—producing deep, transparent color with consistent clarity.",
        ],
        pullQuote:
          "The clear coat dries glassy and even—even on humid workshop afternoons when other lacquers turn hazy.",
      },
      {
        heading: "Shop-Floor Finishing Stack",
        paragraphs: [
          "The workshop documented exact volumetric ratios so every operator could replicate signature amber, walnut, red, and clear finishes without guesswork.",
        ],
        bullets: [
          "Surface cleaning and progressive sanding with thorough compressed-air dust removal.",
          "Consistent tint dosing using Meena Dyes across red, brown, yellow, green, and custom blends.",
          "Smooth dilution with PU Thinner matched specifically for PU Clear Lacquer and PU Matt Lacquer.",
          "Light inter-coat scuff sanding for a durable top finish with strong abrasion and chemical resistance.",
        ],
      },
      {
        heading: "Repeatable Quality at Production Speed",
        paragraphs: [
          "With both PU Clear Lacquer and PU Matt Lacquer stocked alongside calibrated Meena Dyes and PU Thinner, Shree Ganesh handles gloss and soft-matte orders on the same spray line without stopping to troubleshoot hazy finishes.",
          "Batch-to-batch predictability turned what used to be a slow trial-and-error bottleneck into a dependable production workflow.",
        ],
      },
    ],
    disclaimer:
      "Color depth and gloss vary by substrate porosity, prep grit, humidity, and dye concentration. Always run a sample test panel before spraying full production batches.",
    href: "/stories/shree-ganesh-woodcraft",
  },
];

export function getStoryBySlug(slug: string): StoryArticle | undefined {
  return INDUSTRIAL_STORIES.find((story) => story.slug === slug);
}
