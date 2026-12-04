import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteBundle } from "@/lib/content";
import { serializeCategory, serializeProduct } from "@/lib/serializers";
import { CatalogueBrowser } from "@/components/catalogue/catalogue-browser";
import { TrademarkDisclaimer } from "@/components/layout/trademark-disclaimer";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Microsoft 365 Plans & Licensing Catalogue",
  description:
    "Browse Microsoft 365 Business Basic, Business Standard, Business Premium, Apps for Business, Personal, and Family subscriptions with full specifications and side-by-side comparison.",
};

export default async function Microsoft365CataloguePage() {
  const [bundle, productsRaw, categoriesRaw] = await Promise.all([
    getSiteBundle(),
    prisma.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    }),
  ]);

  const products = productsRaw.map(serializeProduct);
  const categories = categoriesRaw.map(serializeCategory);

  return (
    <div className="pb-20">
      {/* Page header */}
      <section className="border-b border-[#DCE4EE] bg-white bg-enterprise-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Product Catalogue
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[42px]">
                Microsoft 365 Subscriptions &amp; Licensing
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Explore business and personal Microsoft 365 editions. Filter by
                category, billing cycle, or capability, inspect full plan
                details, and compare up to four plans side by side.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" asChild>
                <Link href="/compare">Compare Plans</Link>
              </Button>
              <Button asChild>
                <Link href="/business-solutions#quote-form">
                  Need Volume Licensing?
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Browser */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="rounded-xl border border-[#DCE4EE] bg-white p-10 text-center text-sm text-[#516275]">
              Loading catalogue...
            </div>
          }
        >
          <CatalogueBrowser
            initialProducts={products}
            categories={categories}
          />
        </Suspense>

        <TrademarkDisclaimer
          text={bundle.brand.trademarkDisclaimer}
          className="mt-12"
        />
      </section>
    </div>
  );
}
