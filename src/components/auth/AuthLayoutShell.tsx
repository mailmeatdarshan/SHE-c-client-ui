import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";

interface AuthLayoutShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export const AUTH_INPUT_CLASS =
  "w-full rounded-[3px] bg-[#EBEFF2] px-3.5 py-2.5 text-xs text-neutral-900 outline-none placeholder:text-neutral-500 transition-shadow focus:ring-2 focus:ring-[#18B872]";

export const AUTH_SUBMIT_BUTTON_CLASS =
  "w-full rounded-[3px] bg-[#10B971] py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0D9D5F]";

export function AuthLayoutShell({
  title,
  subtitle,
  children,
}: AuthLayoutShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-md px-4 pt-14 pb-20 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-[300px] text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-[26px]">
              {title}
            </h1>
            <div className="mx-auto mt-3 mb-7 h-[1.5px] w-7 bg-neutral-700" />
            {subtitle && (
              <p className="-mt-3 mb-6 text-xs leading-relaxed text-neutral-600">
                {subtitle}
              </p>
            )}
            {children}
          </div>
        </section>
        <NewsletterBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
