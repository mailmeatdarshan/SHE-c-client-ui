import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import StoreProvider from "@/app/StoreProvider";
import QueryProvider from "@/app/QueryProvider";
import { SessionHydrator } from "@/components/auth/SessionHydrator";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchModal } from "@/components/layout/SearchModal";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shri Hari Enterprises — Industrial Paints, Thinners, Dyes & Colors",
  description:
    "Shop Sedacryl Class A industrial coatings, WeatherShield exterior finishes, PU thinners, and concentrated dyes & pigments from Shri Hari Enterprises.",
  icons: {
    icon: [{ url: "/images/shri-hari-emblem.webp", type: "image/webp" }],
    shortcut: "/images/shri-hari-emblem.webp",
    apple: "/images/shri-hari-emblem.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full scroll-smooth antialiased",
        outfit.variable,
        geistMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-full flex flex-col bg-white text-neutral-950">
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <StoreProvider>
            <QueryProvider>
              <SessionHydrator />
              {children}
              <CartDrawer />
              <SearchModal />
            </QueryProvider>
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
