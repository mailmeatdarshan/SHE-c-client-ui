import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HERO_DISCOUNT_TIERS } from "@/data/catalog";

export function HeroSection() {
  return (
    <section
      aria-label="Featured coatings promotion"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#CEE6F0] via-[#DCEAEF] to-[#EBE0CE]"
    >
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
        <div className="relative z-10 px-4 py-12 sm:px-6 lg:col-span-6 lg:px-8 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-700">
            INDIA&apos;S TRUSTED COATINGS &amp; COLOR PARTNER*
          </p>

          <h1 className="mt-3 text-3xl font-black uppercase leading-[1.08] tracking-tight text-[#F8493B] sm:text-5xl">
            FESTIVE &amp; BULK SALE:
            <br />
            UP TO 40% OFF SITEWIDE!
          </h1>

          <ul className="mt-5 space-y-1.5 text-sm font-bold text-neutral-900 sm:text-lg">
            {HERO_DISCOUNT_TIERS.map((tier) => (
              <li key={tier}>{tier}</li>
            ))}
          </ul>

          <div className="mt-6">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 rounded-full bg-[#222325] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-black"
            >
              <span>SHOP NOW</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </div>

          <div className="mt-5 text-base font-extrabold leading-snug sm:text-lg">
            <p className="text-[#F8493B]">+ Up to 45% OFF</p>
            <p className="text-neutral-900">select primers &amp; thinners</p>
          </div>
        </div>

        <div className="relative h-72 w-full sm:h-96 lg:col-span-6 lg:h-[500px]">
          <Image
            src="/images/hero-coatings.jpg"
            alt="Shri Hari Enterprises Nerolac industrial paints, Meena dyes, thinners, PU colors, and lacquers"
            fill
            priority
            className="object-cover object-center lg:object-right"
          />
        </div>
      </div>
    </section>
  );
}
