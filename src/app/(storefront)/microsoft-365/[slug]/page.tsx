import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Cloud,
  FileText,
  GitCompareArrows,
  Laptop,
  Mail,
  Shield,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteBundle } from "@/lib/content";
import { serializeProduct } from "@/lib/serializers";
import { escapeJsonLd } from "@/lib/security";
import { getAppUrl } from "@/lib/env";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppGlyph } from "@/components/marketing/app-glyph";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { ProductDetailPurchase } from "@/components/catalogue/product-detail-purchase";
import { TrademarkDisclaimer } from "@/components/layout/trademark-disclaimer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { name: true, shortDescription: true },
  });
  if (!product) {
    return { title: "Plan Not Found" };
  }
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [bundle, productRaw] = await Promise.all([
    getSiteBundle(),
    prisma.product.findFirst({
      where: { slug, isActive: true, category: { isActive: true } },
      include: { category: true },
    }),
  ]);

  if (!productRaw) {
    notFound();
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: productRaw.id },
      category: { isActive: true },
    },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }],
    take: 3,
  });

  const product = serializeProduct(productRaw);
  const related = relatedRaw.map(serializeProduct);

  const desktopApps = product.includedApps.filter((a) => a.tier === "desktop_web");
  const webMobileApps = product.includedApps.filter((a) => a.tier === "web_mobile");
  const cloudServices = product.includedApps.filter(
    (a) => a.tier === "cloud_service"
  );

  // Build JSON-LD safely — ONLY attach price if actually configured in DB!
  const lowestPriceKobo =
    product.pricingStatus === "CONFIGURED"
      ? [product.monthlyPriceKobo, product.annualPriceKobo]
          .filter((v): v is number => v !== null && v > 0)
          .sort((a, b) => a - b)[0] ?? null
      : null;

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    url: `${getAppUrl()}/microsoft-365/${product.slug}`,
    brand: {
      "@type": "Brand",
      name: "Microsoft",
    },
    ...(lowestPriceKobo !== null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: product.currency,
            price: (lowestPriceKobo / 100).toFixed(2),
            availability: "https://schema.org/InStock",
            seller: {
              "@type": "Organization",
              name: bundle.brand.companyName,
            },
          },
        }
      : {}),
  };

  return (
    <div className="pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: escapeJsonLd(productJsonLd) }}
      />

      {/* Breadcrumb + Top banner */}
      <section className="border-b border-[#DCE4EE] bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#516275]"
          >
            <Link href="/" className="hover:text-[#0078D4]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/microsoft-365" className="hover:text-[#0078D4]">
              Microsoft 365
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#0B1F3A]">{product.name}</span>
          </nav>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {product.category ? (
              <Badge variant="neutral">{product.category.name}</Badge>
            ) : null}
            {product.badgeText ? (
              <Badge variant="default">{product.badgeText}</Badge>
            ) : null}
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[42px]">
            {product.name}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#435568] sm:text-[17px]">
            {product.shortDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/compare?plans=${encodeURIComponent(product.slug)}`}>
                <GitCompareArrows className="h-4 w-4" />
                Compare with other plans
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Main 2-column detail layout */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left detailed specification column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Key spec overview strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#516275]">
                  <Users className="h-4 w-4 text-[#0078D4]" />
                  User Capacity
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">
                  {product.userLimitLabel}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#516275]">
                  <Mail className="h-4 w-4 text-[#0078D4]" />
                  Email Hosting
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">
                  {product.mailboxSummary}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#516275]">
                  <Cloud className="h-4 w-4 text-[#0078D4]" />
                  Cloud Storage
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">
                  {product.storageSummary}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#516275]">
                  <Shield className="h-4 w-4 text-[#0078D4]" />
                  Security Overview
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">
                  {product.securitySummary}
                </p>
              </div>
            </div>

            {/* 1. What the subscription includes */}
            <div className="enterprise-card p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                What the subscription includes
              </h2>
              <p className="text-sm leading-relaxed text-[#263445] whitespace-pre-line">
                {product.fullDescription}
              </p>
              {product.keyFeatures.length > 0 ? (
                <ul className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E9EEF5] pt-5 sm:grid-cols-2">
                  {product.keyFeatures.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-[#263445]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {/* 2. Who it is designed for */}
            <div className="enterprise-card p-6 sm:p-7 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                Who it is designed for
              </h2>
              <p className="text-sm leading-relaxed text-[#263445]">
                {product.targetAudience}
              </p>
            </div>

            {/* 3. Available applications */}
            <div className="enterprise-card p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Available applications &amp; cloud services
                </h2>
                <p className="mt-1 text-xs text-[#516275]">
                  Clearly separated by installed desktop access, browser/mobile
                  access, and cloud platform services.
                </p>
              </div>

              {desktopApps.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#005A9E]">
                    Desktop, Web &amp; Mobile Apps
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {desktopApps.map((app) => (
                      <div
                        key={app.key}
                        className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3"
                      >
                        <AppGlyph appKey={app.key} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                            {app.name}
                          </p>
                          <p className="text-[11px] text-[#516275]">
                            Desktop + Web
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {webMobileApps.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                    Web &amp; Mobile Apps (No Desktop Install)
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {webMobileApps.map((app) => (
                      <div
                        key={app.key}
                        className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3"
                      >
                        <AppGlyph appKey={app.key} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                            {app.name}
                          </p>
                          <p className="text-[11px] text-[#516275]">
                            Web &amp; Mobile
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {cloudServices.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                    Cloud Services &amp; Protection
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {cloudServices.map((app) => (
                      <div
                        key={app.key}
                        className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3"
                      >
                        <AppGlyph appKey={app.key} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                            {app.name}
                          </p>
                          <p className="text-[11px] text-[#516275]">
                            Cloud Service
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* 4. Storage allowances & 6. Device compatibility */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="enterprise-card p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                    <Cloud className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Storage allowances
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#263445]">
                  {product.storageSummary}
                </p>
                <p className="text-xs leading-relaxed text-[#516275]">
                  Mailbox allowance: {product.mailboxSummary}
                </p>
              </div>

              <div className="enterprise-card p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                    <Laptop className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Device compatibility
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#263445]">
                  {product.deviceCompatibility}
                </p>
              </div>
            </div>

            {/* 5. Security features */}
            <div className="enterprise-card p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
                  <Shield className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Security &amp; compliance features
                </h2>
              </div>
              <p className="text-sm text-[#516275]">{product.securitySummary}</p>
              {product.securityFeatures.length > 0 ? (
                <ul className="space-y-2.5 border-t border-[#E9EEF5] pt-4 text-sm text-[#263445]">
                  {product.securityFeatures.map((sf) => (
                    <li key={sf} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>{sf}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {/* 7. Subscription terms — never invented */}
            <div className="enterprise-card p-6 sm:p-7 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                  <FileText className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Subscription terms &amp; fulfilment
                </h2>
              </div>
              {product.subscriptionTerms ? (
                <p className="text-sm leading-relaxed text-[#263445] whitespace-pre-line">
                  {product.subscriptionTerms}
                </p>
              ) : (
                <p className="text-sm leading-relaxed text-[#516275]">
                  Specific renewal windows, billing terms, and commercial
                  conditions for this plan have not been published inline yet
                  and will be provided clearly in writing on your quotation or
                  invoice before you complete purchase. Fulfilment is processed
                  manually by our team following payment verification.
                </p>
              )}
            </div>

            {/* 8. Product-specific FAQs */}
            {product.productFaqs.length > 0 ? (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Frequently asked questions about {product.name}
                </h2>
                <FaqAccordion items={product.productFaqs} />
              </div>
            ) : null}

            <TrademarkDisclaimer text={bundle.brand.trademarkDisclaimer} />
          </div>

          {/* Right sticky purchase / quote panel */}
          <aside className="lg:col-span-4">
            <ProductDetailPurchase product={product} />
          </aside>
        </div>

        {/* Related plans */}
        {related.length > 0 ? (
          <div className="mt-16 border-t border-[#DCE4EE] pt-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                Explore other Microsoft 365 plans
              </h2>
              <Button variant="outline" size="sm" asChild>
                <Link href="/microsoft-365">
                  View All Plans
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/microsoft-365/${item.slug}`}
                  className="enterprise-card enterprise-card-hover flex flex-col p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#0078D4]">
                      {item.badgeText || item.category?.name}
                    </span>
                    <span className="text-[11px] text-[#516275]">
                      {item.userLimitLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0B1F3A]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#516275]">
                    {item.shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0078D4]">
                    View details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
