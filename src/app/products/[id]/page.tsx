import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FEATURED_PRODUCTS } from "@/data/catalog";
import { fetchCatalogProducts, fetchProductById } from "@/lib/catalog-api";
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
  const dummy = FEATURED_PRODUCTS.find((item) => item.id === id);
  if (dummy) {
    return {
      title: `${dummy.name} | Shri Hari Enterprises`,
      description: `Shop ${dummy.name} (${dummy.packSize}) from Shri Hari Enterprises.`,
    };
  }
  return {
    title: "Product Details | Shri Hari Enterprises",
    description:
      "Shop Shri Hari Enterprises industrial paints, thinners, dyes, and coatings.",
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, catalogProducts] = await Promise.all([
    fetchProductById(id),
    fetchCatalogProducts(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <>
      <ProductBuyBox product={product} relatedProducts={catalogProducts} />
      <ProductDetailsSections
        product={product}
        relatedProducts={catalogProducts}
      />
    </>
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-neutral-500">
              Loading product details...
            </div>
          }
        >
          <ProductDetailContent params={params} />
        </Suspense>
        <NewsletterBanner />
      </main>
      <SiteFooter />
    </div>
  );
}
