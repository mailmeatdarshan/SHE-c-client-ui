import Link from "next/link";
import { FOOTER_COLUMNS } from "@/data/catalog";

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#footer", symbol: "IG" },
  { label: "Facebook", href: "#footer", symbol: "FB" },
  { label: "X", href: "#footer", symbol: "X" },
  { label: "LinkedIn", href: "#footer", symbol: "IN" },
  { label: "YouTube", href: "#footer", symbol: "YT" },
];

export function SiteFooter() {
  return (
    <footer
      id="footer"
      className="mt-10 rounded-t-[28px] bg-black px-4 pt-14 pb-10 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-bold tracking-wide text-white">
                {column.title}
              </h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 max-w-xl border border-neutral-800 px-5 py-4 text-center text-[11px] leading-relaxed text-neutral-400">
          Coverage rates, drying windows, and chemical resistance vary by surface
          porosity, primer prep, and ambient humidity. Review product Technical
          Data Sheets (TDS) prior to industrial application.
        </div>

        <div className="mt-8 text-xs text-neutral-400">
          <a
            href="mailto:shriharienterprises.operations@gmail.com"
            className="transition-colors hover:text-white"
          >
            shriharienterprises.operations@gmail.com
          </a>
          <span className="mx-2.5 text-neutral-600">|</span>
          <span>+91 8010537193</span>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-neutral-800/80 pt-6 text-[11px] text-neutral-500 sm:flex-row sm:items-center">
          <p>
            &copy; 2026 Shri Hari Enterprises &middot;{" "}
            <Link href="#footer" className="hover:text-neutral-300">
              Terms
            </Link>{" "}
            &middot;{" "}
            <Link href="#footer" className="hover:text-neutral-300">
              Privacy
            </Link>{" "}
            &middot;{" "}
            <Link href="#footer" className="hover:text-neutral-300">
              Safety &amp; SDS
            </Link>
          </p>

          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <Link
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="flex size-7 items-center justify-center rounded border border-neutral-800 text-[10px] font-bold text-neutral-400 transition-colors hover:border-neutral-600 hover:text-white"
              >
                {social.symbol}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
