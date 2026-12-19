import type { Metadata } from "next";
import { Suspense } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ShopCollection } from "@/components/shop/ShopCollection";
import {
  fetchCatalogCategories,
  fetchCatalogProducts,
} from "@/lib/catalog-api";

export const metadata: Metadata = {
  title: "All Products | Shri Hari Enterprises",
  description:
    "Browse Shri Hari Enterprises Nerolac industrial paints, Meena Dyes, PU/Stoving/Epoxy/NC thinners, PU colors, and STAR lacquers.",
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function ShopCollectionWithParams({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [params, products, categories] = await Promise.all([
    searchParams,
    fetchCatalogProducts(),
    fetchCatalogCategories(),
  ]);

  return (
    <ShopCollection
      initialCategory={params.category ?? "all"}
      initialProducts={products}
      categories={categories}
    />
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<ShopCollection initialCategory="all" />}>
          <ShopCollectionWithParams searchParams={searchParams} />
        </Suspense>
        <NewsletterBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
