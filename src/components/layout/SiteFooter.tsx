import Link from "next/link";
import type { SVGProps } from "react";
import { FOOTER_COLUMNS } from "@/data/catalog";

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.5 22v-8.8h2.9l.44-3.42H13.5V7.6c0-.99.28-1.66 1.7-1.66h1.81V2.88A24.3 24.3 0 0 0 14.37 2.75c-2.61 0-4.4 1.6-4.4 4.52v2.51H7v3.42h2.97V22h3.53Z" />
    </svg>
  );
}

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-1.5 14.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75ZM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68Zm1.39 8.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M21.582 7.186a2.507 2.507 0 0 0-1.768-1.768C18.254 5 12 5 12 5s-6.254 0-7.814.418A2.507 2.507 0 0 0 2.418 7.186C2 8.746 2 12 2 12s0 3.254.418 4.814a2.507 2.507 0 0 0 1.768 1.768C5.746 19 12 19 12 19s6.254 0 7.814-.418a2.507 2.507 0 0 0 1.768-1.768C22 15.254 22 12 22 12s0-3.254-.418-4.814ZM10 15.464V8.536L16 12l-6 3.464Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#footer", Icon: InstagramIcon },
  { label: "Facebook", href: "#footer", Icon: FacebookIcon },
  { label: "X", href: "#footer", Icon: XIcon },
  { label: "LinkedIn", href: "#footer", Icon: LinkedInIcon },
  { label: "YouTube", href: "#footer", Icon: YouTubeIcon },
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
            <Link href="/terms" className="hover:text-neutral-300">
              Terms
            </Link>{" "}
            &middot;{" "}
            <Link href="/privacy" className="hover:text-neutral-300">
              Privacy
            </Link>{" "}
            &middot;{" "}
            <Link href="/safety-sds" className="hover:text-neutral-300">
              Safety &amp; SDS
            </Link>
          </p>

          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                className="flex size-8 items-center justify-center rounded border border-neutral-800 text-neutral-400 transition-colors hover:border-neutral-600 hover:text-white"
              >
                <Icon className="size-4" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
