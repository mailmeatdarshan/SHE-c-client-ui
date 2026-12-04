import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FEATURED_PRODUCTS } from "@/data/catalog";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductDetailsSections } from "@/components/product/ProductDetailsSections";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return FEATURED_PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = FEATURED_PRODUCTS.find((item) => item.id === id);
  if (!product) {
    return { title: "Product Not Found | Shri Hari Enterprises" };
  }
  return {
    title: `${product.name} | Shri Hari Enterprises`,
    description: `Shop ${product.name} (${product.packSize}) from Shri Hari Enterprises.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = FEATURED_PRODUCTS.find((item) => item.id === id);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />
      <main className="flex-1">
        <ProductBuyBox product={product} />
        <ProductDetailsSections product={product} />
        <NewsletterBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
