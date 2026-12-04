import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Check,
  Compass,
  Globe,
  Headphones,
  Layers,
  LifeBuoy,
  RefreshCw,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteBundle } from "@/lib/content";
import { serializeFaq, serializeProduct } from "@/lib/serializers";
import { escapeJsonLd } from "@/lib/security";
import { getAppUrl } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeroWorkspaceComposition } from "@/components/marketing/hero-workspace-composition";
import { InteractiveGradientSurface } from "@/components/marketing/interactive-gradient-surface";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { RevealSection } from "@/components/marketing/reveal-section";

export const dynamic = "force-dynamic";

const TRUST_ICONS = {
  shield: ShieldCheck,
  layers: Layers,
  headphones: Headphones,
  building: Building2,
};

const WHY_ICONS = {
  compass: Compass,
  rocket: Rocket,
  lifeBuoy: LifeBuoy,
  refresh: RefreshCw,
};

const BUSINESS_SEGMENTS = [
  {
    title: "Small businesses",
    summary:
      "Replace generic free webmail with custom-domain Exchange Online, shared OneDrive files, and Microsoft Teams meetings without maintaining local servers.",
    recommended: "Business Basic / Business Standard",
    icon: Users,
    focus: ["Custom domain business email", "Up to 1 TB OneDrive per user", "Simple onboarding"],
  },
  {
    title: "Growing companies",
    summary:
      "Standardize desktop Office applications, collaborative SharePoint workspaces, webinar hosting, and structured license tracking across departments.",
    recommended: "Business Standard / Business Premium",
    icon: TrendingUp,
    focus: ["Desktop Word, Excel, PowerPoint", "Department SharePoint sites", "Flexible seat additions"],
  },
  {
    title: "Enterprise organizations",
    summary:
      "Strengthen identity governance, endpoint security, email migration planning, and multi-tier licensing alignment for larger user counts.",
    recommended: "Business Premium & Custom Licensing",
    icon: Building2,
    focus: ["Tailored volume quotations", "Staged mailbox & file migration", "Security policy guidance"],
  },
  {
    title: "Remote teams",
    summary:
      "Keep distributed staff productive and protected on Windows, macOS, iOS, and Android with real-time co-authoring, Teams, and device policies.",
    recommended: "Business Basic / Business Premium",
    icon: Globe,
    focus: ["Anywhere cloud document sync", "Teams video, chat & calls", "Intune remote device controls"],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Choose your Microsoft 365 plan",
    description:
      "Compare business, desktop app, and personal editions to find the exact capabilities your users need.",
  },
  {
    step: "02",
    title: "Place your order",
    description:
      "Select seat count and billing cycle to check out online, or request a tailored business quotation.",
  },
  {
    step: "03",
    title: "Complete payment",
    description:
      "Pay securely via our server-verified payment gateway integration or settle an approved business invoice.",
  },
  {
    step: "04",
    title: "Receive your subscription activation instructions",
    description:
      "After payment verification, our team prepares your order and delivers guided activation and setup instructions.",
  },
  {
    step: "05",
    title: "Get support when needed",
    description:
      "Access domain setup help, migration assistance, renewal management, and tracked technical support.",
  },
];

const HERO_ECOSYSTEM_APPS = [
  { key: "teams", icon: "/assets/icons/teams.svg", label: "Microsoft Teams", href: "/microsoft-365?q=teams" },
  { key: "exchange", icon: "/assets/icons/exchange.svg", label: "Exchange Online", href: "/microsoft-365?q=exchange" },
  { key: "sharepoint", icon: "/assets/icons/sharepoint.svg", label: "SharePoint", href: "/microsoft-365?q=sharepoint" },
  { key: "onedrive", icon: "/assets/icons/onedrive.svg", label: "OneDrive", href: "/microsoft-365?q=onedrive" },
  { key: "copilot", icon: "/assets/icons/copilot.svg", label: "Microsoft Copilot", href: "/business-solutions" },
  { key: "defender", icon: "/assets/icons/defender.svg", label: "Microsoft Defender", href: "/microsoft-365/microsoft-365-business-premium" },
];

function renderHeroHeadline(headline: string) {
  const token = "Microsoft 365";
  const idx = headline.indexOf(token);
  if (idx === -1) return headline;
  const before = headline.slice(0, idx);
  const after = headline.slice(idx + token.length);
  return (
    <>
      {before}
      <span className="bg-gradient-to-r from-[#60B4F7] via-[#7DD3FC] to-[#BAE6FD] bg-clip-text text-transparent">
        {token}
      </span>
      {after}
    </>
  );
}

export default async function HomePage() {
  const [bundle, productsRaw, faqsRaw] = await Promise.all([
    getSiteBundle(),
    prisma.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 12,
    }),
    prisma.faq.findMany({
      where: { isActive: true, showOnHomepage: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 8,
    }),
  ]);

  const products = productsRaw.map(serializeProduct);
  const faqs = faqsRaw.map(serializeFaq);
  const { brand, credentials, hero, trustPillars, whyUsPillars, closingCta } =
    bundle;

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.companyName,
    legalName: brand.legalName,
    url: getAppUrl(),
    description: brand.description,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: brand.salesEmail,
        ...(brand.phoneHref ? { telephone: brand.phoneHref } : {}),
      },
      {
        "@type": "ContactPoint",
        contactType: "technical support",
        email: brand.supportEmail,
        ...(brand.phoneHref ? { telephone: brand.phoneHref } : {}),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: escapeJsonLd(orgJsonLd) }}
      />

      {/* 1. HERO SECTION */}
      <InteractiveGradientSurface
        as="section"
        className="border-b border-[#163155]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#E2EEF9] backdrop-blur-xs">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                  />
                  {hero.eyebrow}
                </span>
                {credentials.isVerifiedMicrosoftPartner &&
                credentials.partnerBadgeText ? (
                  <Badge className="border-[#38BDF8]/40 bg-[#0078D4]/30 px-2.5 py-1 text-xs text-[#BAE6FD]">
                    {credentials.partnerBadgeText}
                  </Badge>
                ) : null}
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px]">
                {renderHeroHeadline(hero.headline)}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-[17px]">
                {hero.supportingText}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Button size="xl" asChild>
                  <Link href={hero.primaryCtaHref}>
                    {hero.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="xl"
                  variant="outline"
                  asChild
                  className="border-white/25 bg-white/8 text-white hover:border-white/45 hover:bg-white/15 hover:text-white"
                >
                  <Link href={hero.secondaryCtaHref}>{hero.secondaryCtaLabel}</Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-white/12 pt-5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Ecosystem
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {HERO_ECOSYSTEM_APPS.map((app) => (
                    <Link
                      key={app.key}
                      href={app.href}
                      title={app.label}
                      aria-label={app.label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:border-[#60B4F7]/60 hover:bg-white/18"
                    >
                      <Image
                        src={app.icon}
                        alt={app.label}
                        width={22}
                        height={22}
                        unoptimized
                        className="h-[22px] w-[22px] object-contain"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroWorkspaceComposition />
            </div>
          </div>
        </div>
      </InteractiveGradientSurface>

      {/* 2. TRUST PILLARS SECTION */}
      <section className="border-b border-[#DCE4EE] bg-[#F7F9FC] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trustPillars.map((pillar) => {
              const Icon = TRUST_ICONS[pillar.icon] ?? ShieldCheck;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col rounded-xl border border-[#DCE4EE] bg-white p-5 shadow-[0_1px_2px_rgba(11,31,58,0.03)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] text-[#0078D4]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-[15px] font-bold text-[#0B1F3A]">
                    {pillar.title}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#516275]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {credentials.isVerifiedMicrosoftPartner && credentials.verificationNote ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C7E0F4] bg-white px-4 py-3 text-xs text-[#263445]">
              <span>
                <strong className="text-[#0B1F3A]">Verified Credentials:</strong>{" "}
                {credentials.verificationNote}
              </span>
              {credentials.partnerId ? (
                <span className="font-mono text-[#005A9E]">
                  ID: {credentials.partnerId}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* 3. MICROSOFT 365 PRODUCT SHOWCASE */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Licensing Catalogue
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                Microsoft 365 plans for every workload
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Select the right combination of Office applications, Exchange
                Online business email, Microsoft Teams, OneDrive, SharePoint,
                and endpoint security.
              </p>
            </div>
          </RevealSection>

          <div className="mt-9">
            <ProductShowcase products={products} />
          </div>
        </div>
      </section>

      {/* 4. BUSINESS SOLUTIONS SECTION */}
      <section className="border-y border-[#DCE4EE] bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                  Business Solutions
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                  Built for organizations at every stage
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#516275]">
                  Beyond licensing, we support business email setup, domain
                  integration, mailbox migration, Microsoft Teams rollouts, and
                  SharePoint architecture.
                </p>
              </div>
              <Button variant="outline" asChild className="self-start md:self-auto">
                <Link href="/business-solutions">
                  Explore Business Solutions
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </RevealSection>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_SEGMENTS.map((seg, i) => {
              const Icon = seg.icon;
              return (
                <RevealSection key={seg.title} delay={i * 0.05}>
                  <div className="flex h-full flex-col rounded-xl border border-[#DCE4EE] bg-[#F7F9FC] p-6 transition-colors hover:border-[#A8C3DF] hover:bg-white">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                      {seg.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#516275]">
                      {seg.summary}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-4 text-xs text-[#263445]">
                      {seg.focus.map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 pt-2">
                      <p className="text-[11px] font-medium text-[#516275]">
                        Typical fit:{" "}
                        <span className="font-semibold text-[#005A9E]">
                          {seg.recommended}
                        </span>
                      </p>
                    </div>
                  </div>
                </RevealSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US SECTION */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Why Choose {brand.companyName}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                End-to-end licensing, deployment, and lifecycle support
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Purchasing cloud licenses is only the first step. We help you
                select accurately, deploy cleanly, and keep subscriptions
                organized year-round.
              </p>
            </div>
          </RevealSection>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {whyUsPillars.map((item, i) => {
              const Icon = WHY_ICONS[item.icon] ?? Compass;
              return (
                <RevealSection key={item.title} delay={i * 0.05}>
                  <div className="enterprise-card flex h-full flex-col p-6 sm:p-7">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] text-[#0078D4]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#516275]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    {item.highlights.length > 0 ? (
                      <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E9EEF5] pt-4 text-[13px] text-[#263445] sm:pl-15">
                        {item.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0078D4]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </RevealSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS — 5 STEPS */}
      <section className="border-y border-[#DCE4EE] bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                A clear, verified five-step onboarding process
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Every order undergoes server-side payment verification and
                guided fulfilment so your team gets accurate onboarding without
                guesswork.
              </p>
            </div>
          </RevealSection>

          <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((s, idx) => (
              <li
                key={s.step}
                className="relative flex flex-col rounded-xl border border-[#DCE4EE] bg-[#F7F9FC] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0078D4] font-mono text-xs font-bold text-white">
                    {s.step}
                  </span>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 ? (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden h-4 w-4 text-[#9EB4CC] lg:block"
                    />
                  ) : null}
                </div>
                <h3 className="mt-4 font-display text-[15px] font-bold leading-snug text-[#0B1F3A]">
                  {s.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#516275]">
                  {s.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                Clear answers about licensing and activation
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base text-[#516275]">
                Everything you need to know about selecting plans, payments,
                email migration, and our independent reseller workflow.
              </p>
            </div>
          </RevealSection>

          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>

          <div className="mt-6 text-center">
            <Button variant="outline" asChild>
              <Link href="/support#faqs">
                View all FAQs &amp; Support Center
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 8. CLOSING CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <InteractiveGradientSurface
          as="div"
          className="mx-auto max-w-7xl rounded-2xl px-6 py-14 shadow-[0_20px_50px_-20px_rgba(11,31,58,0.45)] sm:px-12 sm:py-16 lg:px-16"
        >
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
                Get Started with {brand.companyName}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {closingCta.headline}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                {closingCta.description}
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button size="xl" asChild>
                <Link href={closingCta.primaryHref}>
                  {closingCta.primaryLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="xl"
                variant="outline"
                asChild
                className="border-white/25 bg-white/8 text-white hover:bg-white/15 hover:text-white hover:border-white/40"
              >
                <Link href={closingCta.secondaryHref}>
                  {closingCta.secondaryLabel}
                </Link>
              </Button>
            </div>
          </div>
        </InteractiveGradientSurface>
      </section>
    </>
  );
}
