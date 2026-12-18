import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  HeartPulse,
  PaintBucket,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";

export const metadata: Metadata = {
  title: "Careers | Shri Hari Enterprises",
  description:
    "Explore careers, workplace culture, benefits, and open roles at Shri Hari Enterprises.",
};

const CULTURE_PHOTOS = [
  {
    src: "/images/career-lab-desk.jpg",
    alt: "Formulation lab desk with color shade cards and coated panels",
  },
  {
    src: "/images/career-team-founders.jpg",
    alt: "Shri Hari Enterprises engineering and operations teammates outdoors",
  },
  {
    src: "/images/career-site-inspection.jpg",
    alt: "Coating specialists reviewing exterior shade swatches on site",
  },
  {
    src: "/images/career-warehouse-crew.jpg",
    alt: "Quality engineer inspecting batch-tested coating pails in tinting studio",
  },
];

const BENEFITS = [
  {
    label: "Comprehensive health plan",
    Icon: HeartPulse,
  },
  {
    label: "Monthly meal & site allowance",
    Icon: Utensils,
  },
  {
    label: "Workplace safety & wellness",
    Icon: ShieldCheck,
  },
  {
    label: "Technical guides & library access",
    Icon: BookOpen,
  },
  {
    label: "Work-life & mental well-being",
    Icon: Sparkles,
  },
  {
    label: "Annual upskilling stipend",
    Icon: GraduationCap,
  },
  {
    label: "Competitive salary & incentives",
    Icon: Wallet,
  },
  {
    label: "Flexible paid time off",
    Icon: CalendarCheck,
  },
  {
    label: "Employee coating allowances",
    Icon: PaintBucket,
  },
];

export default function CareersPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Intro */}
        <section className="mx-auto max-w-3xl px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-14">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
            Join Shri Hari Enterprises
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            We&rsquo;re a team of builders and problem-solvers. Everyone at Shri
            Hari Enterprises is given the ownership, support, and resources
            they need to do their best work. We set ambitious manufacturing and
            service goals and surpass them &mdash; making a lasting impact while
            taking pride in every batch.
          </p>
          <div className="mt-8">
            <a
              href="#open-positions"
              className="inline-flex items-center justify-center rounded-md bg-[#18B872] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#149e62]"
            >
              See Open Roles
            </a>
          </div>
        </section>

        {/* Horizontal Culture Photo Strip */}
        <section
          aria-label="Life at Shri Hari Enterprises"
          className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CULTURE_PHOTOS.map((photo) => (
              <div
                key={photo.src}
                className="relative aspect-[16/10] overflow-hidden rounded-xl bg-neutral-100"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
            Do your best work
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            We are extremely intentional about how we support our team as
            individuals. Every benefit contributes to your technical growth,
            well-being, workplace safety, and long-term craft.
          </p>

          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
            {BENEFITS.map(({ label, Icon }) => (
              <div key={label} className="flex flex-col items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-full border border-neutral-100 bg-white text-[#18B872] shadow-[0_6px_24px_rgba(0,0,0,0.06)]">
                  <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                </div>
                <p className="text-sm font-medium text-neutral-700">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 flex justify-center">
            <Link
              href="/about#values"
              className="inline-flex max-w-xs items-center justify-center rounded-md bg-[#18B872] px-7 py-3.5 text-center text-sm font-semibold leading-snug text-white transition-colors hover:bg-[#149e62]"
            >
              Learn about the values and culture at Shri Hari Enterprises
            </Link>
          </div>
        </section>

        {/* Open Positions */}
        <section
          id="open-positions"
          className="mx-auto max-w-3xl scroll-mt-24 px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20"
        >
          <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
            Open Positions
          </h2>
          <p className="mt-6 text-base text-neutral-600 sm:text-lg">
            No positions currently available. Please check back at a later date.
          </p>

          <p className="mx-auto mt-20 max-w-2xl text-center text-xs leading-relaxed text-neutral-500">
            Shri Hari Enterprises is an equal opportunity employer with
            dedicated teammates across our manufacturing, lab, warehouse, and
            dealer operations &mdash; committed to a work environment of
            respect, hard work, and craft.
          </p>
        </section>

        <NewsletterBanner />
      </main>

      <SiteFooter />
    </div>
  );
}
