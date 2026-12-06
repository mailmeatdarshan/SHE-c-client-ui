import { Suspense } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { BundleBanner } from "@/components/home/BundleBanner";
import { LearnSection } from "@/components/home/LearnSection";
import { SuccessStories } from "@/components/home/SuccessStories";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import {
  fetchCatalogCategories,
  fetchCatalogProducts,
} from "@/lib/catalog-api";

async function DynamicCategoryGrid() {
  const categories = await fetchCatalogCategories();
  return <CategoryGrid categories={categories} />;
}

async function DynamicFeaturedProducts() {
  const [products, categories] = await Promise.all([
    fetchCatalogProducts(),
    fetchCatalogCategories(),
  ]);
  return <FeaturedProducts products={products} categories={categories} />;
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <Suspense fallback={<CategoryGrid />}>
          <DynamicCategoryGrid />
        </Suspense>
        <Suspense fallback={<FeaturedProducts />}>
          <DynamicFeaturedProducts />
        </Suspense>
        <BundleBanner />
        <LearnSection />
        <SuccessStories />
        <ReviewsSection />
        <NewsletterBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
