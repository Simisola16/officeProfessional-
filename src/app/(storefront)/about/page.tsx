import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Target,
} from "lucide-react";
import { getSiteBundle } from "@/lib/content";
import { TrademarkDisclaimer } from "@/components/layout/trademark-disclaimer";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about our mission, vision, approach, and values as an independent Microsoft 365 licensing and cloud productivity solutions provider.",
};

const VALUES = [
  {
    title: "Honest Representation",
    description:
      "We communicate clearly about pricing, subscription terms, manual fulfilment timelines, and our status as an independent reseller—never overstating affiliations.",
    icon: ShieldCheck,
  },
  {
    title: "Technical Precision",
    description:
      "From DNS authentication records (SPF, DKIM, DMARC) to mailbox migrations and SharePoint permissions, we prioritize accurate setup over rushed shortcuts.",
    icon: Compass,
  },
  {
    title: "Security by Default",
    description:
      "We advocate practical workspace security fundamentals including multi-factor authentication, role separation, and verified server-side transactions.",
    icon: Lock,
  },
  {
    title: "Customer Accountability",
    description:
      "Every order, quote, and support ticket carries a trackable reference so customers always know what stage their request is in and who to contact.",
    icon: HeartHandshake,
  },
];

const APPROACH_STEPS = [
  {
    title: "Consultative licensing selection",
    text: "Rather than pushing the highest tier for every employee, we help organizations map roles to Business Basic, Business Standard, Business Premium, or Apps for Business.",
  },
  {
    title: "Transparent purchasing & verification",
    text: "Published prices and subscription terms are managed directly by our team. Online payments are strictly verified server-side before fulfilment begins.",
  },
  {
    title: "Guided deployment & onboarding",
    text: "We deliver structured activation instructions and offer dedicated deployment services for custom domain setup, Exchange Online migration, Teams, and SharePoint.",
  },
  {
    title: "Organized lifecycle support",
    text: "Track orders, review subscription summaries, coordinate renewals, and open support conversations in one customer portal.",
  },
];

export default async function AboutPage() {
  const { brand, credentials } = await getSiteBundle();

  return (
    <div className="pb-20">
      {/* Intro hero */}
      <section className="border-b border-[#DCE4EE] bg-white bg-enterprise-grid py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
              About {brand.companyName}
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[44px]">
              Focused Microsoft 365 licensing and practical cloud guidance.
            </h1>
            <p className="text-base leading-relaxed text-[#435568] sm:text-[17px]">
              {brand.companyName} is a dedicated Microsoft 365 cloud solutions
              and licensing business built to help individuals, startups, SMEs,
              and larger organizations adopt, configure, and manage modern cloud
              productivity software with confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Company profile & Mission / Vision */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="enterprise-card p-7 sm:p-8 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] text-[#0078D4]">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Our Mission
            </h2>
            <p className="text-sm leading-relaxed text-[#435568] sm:text-[15px]">
              To make acquiring, deploying, and managing Microsoft 365
              subscriptions straightforward, transparent, and well-supported for
              businesses and individual professionals—removing technical friction
              around email setup, migration, licensing selection, and ongoing
              account management.
            </p>
          </div>

          <div className="enterprise-card p-7 sm:p-8 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Our Vision
            </h2>
            <p className="text-sm leading-relaxed text-[#435568] sm:text-[15px]">
              To be a trusted, dependable destination for cloud productivity
              licensing and deployment support—recognized for technical clarity,
              responsible security practices, honest pricing disclosures, and
              responsive human support.
            </p>
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
              Our Approach
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
              Practical delivery built around clarity and control
            </h2>
            <p className="text-sm leading-relaxed text-[#516275] sm:text-base">
              We focus exclusively on the Microsoft 365 productivity ecosystem:
              subscriptions, Office applications, Exchange Online, Microsoft
              Teams, SharePoint, OneDrive, domain configuration, data migration,
              and ongoing subscription stewardship.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4">
            {APPROACH_STEPS.map((step, i) => (
              <div
                key={step.title}
                className="enterprise-card flex items-start gap-4 p-5 sm:p-6"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EFF6FC] border border-[#C7E0F4] font-mono text-xs font-bold text-[#0078D4]">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#516275]">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why customers choose us */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-7 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Why customers choose {brand.companyName}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Dedicated specialization in Microsoft 365 licensing & workloads",
              "Clear side-by-side plan comparisons before purchase",
              "Support for both online ordering and custom business quotations",
              "Server-side payment verification and guided manual fulfilment",
              "Domain integration, email setup & migration services available",
              "Accessible customer account portal for orders, subscriptions & tickets",
            ].map((point) => (
              <div
                key={point}
                className="flex items-start gap-2.5 rounded-lg border border-[#E9EEF5] bg-[#F7F9FC] p-4 text-sm text-[#263445]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
            Professional Values
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            Principles that guide our work
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="enterprise-card p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] text-[#0078D4]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  {v.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#516275]">
                  {v.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Independence / Verified credentials disclosure */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-6">
        {credentials.isVerifiedMicrosoftPartner && credentials.partnerBadgeText ? (
          <div className="rounded-xl border border-[#C7E0F4] bg-[#EFF6FC] p-6">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Published Partner Credentials
            </h2>
            <p className="mt-1.5 text-sm text-[#263445]">
              {credentials.partnerBadgeText}
              {credentials.partnerId ? ` (ID: ${credentials.partnerId})` : ""}
            </p>
            {credentials.verificationNote ? (
              <p className="mt-1 text-xs text-[#516275]">
                {credentials.verificationNote}
              </p>
            ) : null}
          </div>
        ) : (
          <TrademarkDisclaimer text={brand.trademarkDisclaimer} />
        )}

        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-[#0B1F3A] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Have questions about licensing for your team?
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Speak directly with our team or browse the Microsoft 365 catalogue.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contact">
                Contact Us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/8 text-white hover:bg-white/15 hover:text-white"
            >
              <Link href="/microsoft-365">Browse Plans</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
