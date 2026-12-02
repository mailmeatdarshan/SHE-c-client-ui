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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <CategoryGrid />
        <FeaturedProducts />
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
