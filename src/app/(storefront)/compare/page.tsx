import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteBundle } from "@/lib/content";
import { serializeProduct } from "@/lib/serializers";
import { ComparisonMatrix } from "@/components/catalogue/comparison-matrix";
import { TrademarkDisclaimer } from "@/components/layout/trademark-disclaimer";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Microsoft 365 Plans Side by Side",
  description:
    "Compare Microsoft 365 Business Basic, Standard, Premium, Apps for Business, Personal, and Family plans across applications, email, cloud storage, security, device limits, and user capacity.",
};

export default async function ComparePage() {
  const [bundle, productsRaw] = await Promise.all([
    getSiteBundle(),
    prisma.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  const products = productsRaw.map(serializeProduct);

  return (
    <div className="pb-20">
      <section className="border-b border-[#DCE4EE] bg-white bg-enterprise-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Plan Comparison
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[42px]">
                Compare Microsoft 365 plans side by side
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Evaluate desktop vs. web applications, Exchange Online email,
                OneDrive and SharePoint storage, cybersecurity controls, device
                compatibility, and user limits.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <Link href="/microsoft-365">Back to Catalogue</Link>
              </Button>
              <Button asChild>
                <Link href="/business-solutions#quote-form">
                  Ask for Recommendation
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="enterprise-card p-10 text-center text-sm text-[#516275]">
              Loading comparison table...
            </div>
          }
        >
          <ComparisonMatrix products={products} />
        </Suspense>

        <TrademarkDisclaimer
          text={bundle.brand.trademarkDisclaimer}
          className="mt-10"
        />
      </section>
    </div>
  );
}
