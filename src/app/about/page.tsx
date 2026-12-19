import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FlaskConical,
  Package,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Our Story & Mission | Shri Hari Enterprises",
  description:
    "Discover how Shri Hari Enterprises delivers high-solids industrial coatings, pure thinners, calibrated dyes, and exterior finishes across India.",
};

const CORE_VALUES = [
  {
    title: "Purity",
    description: "Zero diluted solvents or cheap fillers that compromise film life.",
  },
  {
    title: "Quality",
    description: "Batch-tested resin solids, opacity, and shade consistency.",
  },
  {
    title: "Reliability",
    description: "Predictable drying times built for monsoon heat and industrial wear.",
  },
  {
    title: "Partnership",
    description: "Direct support for dealers, contractors, and OEM finishing lines.",
  },
] as const;

const PILLAR_CARDS = [
  {
    id: "formulations",
    icon: Package,
    shadowClass: "shadow-[-5px_6px_0px_0px_#D99B00]",
    lead: "Delivers paints, thinners, primers, and dyes",
    rest: "engineered for architectural and heavy industrial durability.",
  },
  {
    id: "solids",
    icon: FlaskConical,
    shadowClass: "shadow-[-5px_6px_0px_0px_#EA580C]",
    lead: "Uses clean, high-solids resin formulations",
    rest: "that are batch-tested for UV resistance, gloss retention, and corrosion protection.",
  },
  {
    id: "custom",
    icon: SlidersHorizontal,
    shadowClass: "shadow-[-5px_6px_0px_0px_#991B1B]",
    lead: "Calibrates pigments and tailors pack sizes",
    rest: "across stoving enamels, Meena dyes, thinners, PU colors, and clear & matt lacquers.",
  },
  {
    id: "network",
    icon: Users,
    shadowClass: "shadow-[-5px_6px_0px_0px_#65A30D]",
    lead: "Guides, supports, and equips our network",
    rest: "of contractors, hardware dealers, and fabricators with transparent pricing and dependable dispatch.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-950">
      <AnnouncementBar />
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 pb-6 sm:px-6 lg:space-y-10 lg:pt-10">
          {/* 1. PURPOSE — What We Do */}
          <section className="overflow-clip rounded-2xl border border-neutral-300/80 bg-[#FDF0DE]">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="flex flex-col justify-center px-7 py-10 sm:px-12 sm:py-14 lg:col-span-6 lg:px-14">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-600">
                  PURPOSE
                </p>
                <h1 className="mt-3 text-4xl font-extrabold leading-[1.06] tracking-tight text-neutral-950 sm:text-5xl">
                  What
                  <br />
                  We Do
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-neutral-800 sm:text-lg">
                  Empowering your projects with true-solids coatings in a market
                  full of diluted shortcuts.
                </p>
              </div>

              <div className="relative min-h-[280px] sm:min-h-[360px] lg:col-span-6 lg:min-h-[420px]">
                <Image
                  src="/images/about-purpose-team.jpg"
                  alt="Shri Hari Enterprises contractors and project architects walking beside coated modern villas"
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </section>

          {/* 2. OUR MISSION — How We Do It */}
          <section
            id="mission"
            className="overflow-clip rounded-2xl border border-neutral-300/80 bg-[#FDF0DE] px-7 py-10 sm:px-12 sm:py-14 lg:px-14"
          >
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-600">
                  OUR MISSION
                </p>
                <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl">
                  How We
                  <br />
                  Do It
                </h2>
                <p className="mt-5 text-lg font-medium leading-snug text-neutral-900 sm:text-xl">
                  Conventional coating supply has been cutting corners.
                </p>
                <p className="mt-4 text-xs leading-relaxed text-neutral-700 sm:text-sm">
                  Paints, primers, and thinners made from overloaded extenders,
                  watered-down binders, and impure recycled solvents are sold as
                  standard (even heavy-duty) grades.
                </p>
                <p className="mt-3.5 text-xs leading-relaxed text-neutral-700 sm:text-sm">
                  Most buyers aren&apos;t shown how low resin solids cause early
                  chalking, rust creep, and patchy gloss within months—forcing
                  costly rework.{" "}
                  <strong className="font-bold text-neutral-950">
                    That&apos;s where we come in.
                  </strong>
                </p>
              </div>

              {/* Staggered Visual Collage */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="flex flex-col gap-3.5 sm:gap-4">
                    <div className="ml-auto flex aspect-[4/4.6] w-full max-w-[200px] items-center justify-center rounded-2xl border border-neutral-900/15 bg-[#F59E0B] p-4 shadow-xs">
                      <div className="relative size-full overflow-hidden rounded-xl bg-white">
                        <Image
                          src="/images/prod-nerolac-industrial.jpg"
                          alt="Nerolac industrial stoving enamel tin"
                          fill
                          className="object-contain p-2"
                        />
                      </div>
                    </div>

                    <div className="ml-auto aspect-[5/3.6] w-full max-w-[250px] overflow-hidden rounded-2xl border border-neutral-900/15 bg-[#784B3C] p-3 shadow-xs">
                      <div className="relative size-full overflow-hidden rounded-xl bg-white">
                        <Image
                          src="/images/prod-she-thinner.jpg"
                          alt="Shri Hari Enterprises industrial thinner container"
                          fill
                          className="object-contain p-2"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3.5 pt-3 sm:gap-4 sm:pt-5">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-neutral-900/15 bg-neutral-900 shadow-xs">
                      <Image
                        src="/images/about-lab-pour.jpg"
                        alt="Formulation chemist pouring high-solids coating resin in lab"
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="relative aspect-[4/3] flex-1 overflow-hidden rounded-2xl border border-neutral-900/15 bg-neutral-900 shadow-xs">
                        <Image
                          src="/images/about-applicator-finish.jpg"
                          alt="Specialist applying matte protective industrial finish on steel beam"
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="flex aspect-[4/4.5] w-28 shrink-0 items-center justify-center rounded-2xl border border-neutral-900/15 bg-[#F6B3D0] p-2.5 shadow-xs sm:w-36 sm:p-3">
                        <div className="relative size-full overflow-hidden rounded-xl bg-white">
                          <Image
                            src="/images/prod-pu-colors.jpg"
                            alt="Shri Hari PU Colors bucket"
                            fill
                            className="object-contain p-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. TAKING ACTION — Why We Do It + Our Core Values */}
          <section
            id="values"
            className="overflow-clip rounded-2xl border border-neutral-300/80 bg-[#FDF0DE] px-7 py-10 sm:px-12 sm:py-14 lg:px-14"
          >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-600">
                  TAKING ACTION
                </p>
                <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl">
                  Why We
                  <br />
                  Do It
                </h2>
                <p className="mt-6 max-w-sm text-lg leading-snug text-neutral-800 sm:text-xl">
                  By shining a light on the compromises inside conventional paint
                  supply, we&apos;re helping India build finishes that truly
                  last.
                </p>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-neutral-800 sm:text-[15px] lg:col-span-7 lg:pt-6">
                <p>
                  Across residential facades, fabrication shops, and commercial
                  warehouses, premature coating failure costs contractors far
                  more in labor than the price of a better tin.
                </p>
                <p>
                  We don&apos;t believe in chasing artificial &ldquo;economy&rdquo;
                  pricing by stripping away titanium dioxide opacity or acrylic
                  urethane binders.
                </p>
                <p>
                  Durability matters because a single coat of Nerolac stoving
                  enamel or PU finish stands between structural steel, industrial
                  equipment, and years of heat, wear, and monsoon rain.
                </p>
                <p>
                  That&apos;s why every drum of solvent, batch of concentrated
                  pigment, and gallon of topcoat from Shri Hari Enterprises is
                  checked for uniform viscosity, film hardness, and color fidelity
                  before it reaches your site.
                </p>
              </div>
            </div>

            {/* Core Values Banner Block */}
            <div className="mx-auto mt-12 max-w-2xl overflow-hidden rounded-xl border border-neutral-900/15 bg-white shadow-xs">
              <div className="relative flex flex-col justify-end bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-700 px-6 py-6 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                  Shri Hari Enterprises · Foundation
                </p>
                <h3 className="mt-1 text-2xl font-extrabold tracking-tight">
                  Our Core Values
                </h3>
              </div>

              <ul className="grid grid-cols-2 divide-x divide-y divide-neutral-200 bg-[#FAF2E4] sm:grid-cols-4 sm:divide-y-0">
                {CORE_VALUES.map((val) => (
                  <li key={val.title} className="p-4">
                    <p className="text-xs font-extrabold text-neutral-950">
                      {val.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-neutral-700">
                      {val.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. 4 Offset-Shadow Foundation Cards + Closing Invite */}
          <section className="py-10 sm:py-12">
            <h2 className="mx-auto max-w-3xl text-center text-lg font-medium text-neutral-900 sm:text-xl">
              Building on proven formulation science,{" "}
              <strong className="font-extrabold">Shri Hari Enterprises:</strong>
            </h2>

            <ul className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PILLAR_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <li
                    key={card.id}
                    className={`rounded-2xl border border-neutral-900 bg-[#FDF0DE] p-6 ${card.shadowClass}`}
                  >
                    <Icon
                      className="size-7 text-neutral-900 stroke-[1.6]"
                      aria-hidden="true"
                    />
                    <p className="mt-5 text-xs leading-relaxed text-neutral-800 sm:text-[13px]">
                      <strong className="font-bold text-neutral-950">
                        {card.lead}
                      </strong>{" "}
                      {card.rest}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mx-auto mt-14 max-w-2xl text-center">
              <p className="text-base leading-relaxed text-neutral-800 sm:text-lg">
                We celebrate what better looks like:
                <br />
                in every structure we coat and every partnership we build.
              </p>

              <p className="mt-8 text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl">
                And you&apos;re invited to build with us.
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
                Discover Shri Hari Enterprises.
              </p>

              <div className="mt-7">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#222325] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
                >
                  <span>Explore Our Catalog</span>
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
                    <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </section>
        </div>

        <NewsletterBanner />
      </main>

      <SiteFooter />
    </div>
  );
}
