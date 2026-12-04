import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  CloudCog,
  FolderGit2,
  Globe,
  Headphones,
  KeyRound,
  Mail,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { QuoteRequestForm } from "@/components/forms/quote-request-form";
import { InteractiveGradientSurface } from "@/components/marketing/interactive-gradient-surface";
import { TrademarkDisclaimer } from "@/components/layout/trademark-disclaimer";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Business Solutions & Cloud Deployment",
  description:
    "Microsoft 365 deployment, custom business email setup, domain integration, data migration, Microsoft Teams implementation, SharePoint setup, license management, and ongoing technical support.",
};

const SOLUTIONS = [
  {
    title: "Microsoft 365 deployment",
    description:
      "Structured tenant provisioning, user onboarding, role-based licensing assignment, security defaults, and multi-factor authentication rollout.",
    icon: CloudCog,
    deliverables: [
      "Tenant setup & admin hardening",
      "Security defaults & MFA configuration",
      "Role-aligned license assignment",
    ],
  },
  {
    title: "Business email configuration",
    description:
      "Launch reliable Exchange Online mailboxes on your corporate domain with shared mailboxes, distribution groups, and deliverability hygiene.",
    icon: Mail,
    deliverables: [
      "User & shared mailbox creation",
      "Outlook desktop & mobile setup guides",
      "Mail flow rules & anti-spam tuning",
    ],
  },
  {
    title: "Domain integration",
    description:
      "Clean DNS onboarding connecting your custom domain to Microsoft 365 with verified email authentication records to protect sender reputation.",
    icon: Globe,
    deliverables: [
      "TXT ownership verification",
      "MX, Autodiscover & CNAME records",
      "SPF, DKIM & DMARC alignment",
    ],
  },
  {
    title: "Data migration",
    description:
      "Low-disruption transfer of legacy mailboxes, calendars, contacts, and shared files from webmail, IMAP hosts, or other cloud platforms.",
    icon: ArrowUpDown,
    deliverables: [
      "Pre-migration mailbox sizing audit",
      "Staged cutover with minimal downtime",
      "Post-migration validation checks",
    ],
  },
  {
    title: "Microsoft Teams implementation",
    description:
      "Design clear team structures, channels, guest access governance, meeting policies, and user onboarding for hybrid and remote collaboration.",
    icon: Users,
    deliverables: [
      "Channel & permission architecture",
      "External & guest sharing controls",
      "Webinar & meeting policy setup",
    ],
  },
  {
    title: "SharePoint setup",
    description:
      "Establish structured SharePoint team sites and OneDrive sync standards to replace disorganized local drives and email attachments.",
    icon: FolderGit2,
    deliverables: [
      "Department document libraries",
      "Access permissions & sharing rules",
      "Version history & retention awareness",
    ],
  },
  {
    title: "License management",
    description:
      "Centralize commercial Microsoft 365 seat counts, optimize plan mixes across teams, add or reassign licenses, and track renewal cycles.",
    icon: KeyRound,
    deliverables: [
      "Consolidated billing & quotes",
      "Mix-and-match edition optimization",
      "Renewal scheduling & reminders",
    ],
  },
  {
    title: "Ongoing technical support",
    description:
      "Direct access to practical assistance for onboarding new staff, resolving email or login issues, and evolving your Microsoft 365 setup.",
    icon: Headphones,
    deliverables: [
      "Tracked ticket portal & email support",
      "Dedicated onboarding assistance",
      "Guided troubleshooting documentation",
    ],
  },
];

const ENGAGEMENT_STEPS = [
  {
    num: "01",
    title: "Discovery & Scoping",
    detail: "Review team headcount, existing email/files, security needs, and target timeline.",
  },
  {
    num: "02",
    title: "Licensing & Quote",
    detail: "Receive a clear written proposal covering recommended plans, seats, and deployment scope.",
  },
  {
    num: "03",
    title: "Guided Deployment",
    detail: "Execute tenant setup, DNS cutover, migration, and security baseline configuration.",
  },
  {
    num: "04",
    title: "Handover & Support",
    detail: "Confirm admin access, distribute onboarding steps, and transition to ongoing support.",
  },
];

export default async function BusinessSolutionsPage() {
  const [bundle, user, plansRaw] = await Promise.all([
    getSiteBundle(),
    getCurrentUser(),
    prisma.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      select: { slug: true, name: true },
      orderBy: [{ sortOrder: "asc" }],
    }),
  ]);

  return (
    <div className="pb-20">
      {/* Hero header */}
      <InteractiveGradientSurface
        as="section"
        className="border-b border-[#DCE4EE] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
              Business &amp; Enterprise Services
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
              Microsoft 365 licensing paired with dependable deployment support.
            </h1>
            <p className="text-base leading-relaxed text-slate-300 sm:text-[17px]">
              Whether you are moving your company off legacy webmail,
              standardizing Microsoft Teams across offices, or hardening remote
              devices with Business Premium, {bundle.brand.companyName} guides
              every stage from scoping to ongoing support.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" asChild>
                <a href="#quote-form">
                  Request a Custom Quote
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-white/25 bg-white/8 text-white hover:bg-white/15 hover:text-white"
              >
                <Link href="/compare">Compare Business Plans</Link>
              </Button>
            </div>
          </div>
        </div>
      </InteractiveGradientSurface>

      {/* 8 core solutions */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            End-to-end cloud productivity services
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#516275] sm:text-base">
            Select standalone licensing or pair your subscription order with
            structured implementation services scoped to your environment.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SOLUTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="enterprise-card flex flex-col p-6 transition-colors hover:border-[#A8C3DF]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] text-[#0078D4]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#0B1F3A]">
                  {s.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#516275] sm:text-[13px]">
                  {s.description}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-[#E9EEF5] pt-3.5 text-xs text-[#263445]">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0078D4]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Engagement workflow */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-6 sm:p-8 lg:p-10">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A] sm:text-2xl">
            How our business engagements run
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ENGAGEMENT_STEPS.map((st) => (
              <div key={st.num} className="space-y-2">
                <span className="font-mono text-xs font-bold text-[#0078D4]">
                  PHASE {st.num}
                </span>
                <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                  {st.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#516275] sm:text-sm">
                  {st.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Request Form */}
      <section
        id="quote-form"
        className="mx-auto max-w-4xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8"
      >
        <div className="enterprise-card p-6 sm:p-8 lg:p-10">
          <div className="border-b border-[#E9EEF5] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
              Tailored Proposal
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
              Request a Microsoft 365 quote
            </h2>
            <p className="mt-2 text-sm text-[#516275]">
              Share your team size, plans of interest, and deployment needs. We
              will prepare a clear written quote with current USD pricing and
              applicable subscription terms.
            </p>
          </div>

          <div className="mt-6">
            <Suspense
              fallback={
                <p className="text-sm text-[#516275]">Loading form...</p>
              }
            >
              <QuoteRequestForm
                availablePlans={plansRaw}
                defaultUser={user}
              />
            </Suspense>
          </div>
        </div>

        <TrademarkDisclaimer
          text={bundle.brand.trademarkDisclaimer}
          className="mt-8"
        />
      </section>
    </div>
  );
}
