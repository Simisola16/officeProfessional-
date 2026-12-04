"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers } from "lucide-react";
import { AppGlyph } from "@/components/marketing/app-glyph";
import { cn } from "@/lib/utils";

type ScenarioKey = "collaboration" | "migration" | "ai" | "security";

interface SolutionScenario {
  key: ScenarioKey;
  tabLabel: string;
  tag: string;
  title: string;
  recommendedTier: string;
  recommendedHref: string;
  recommendedLabel: string;
  workloads: {
    appKey: string;
    name: string;
    detail: string;
    badge: string;
  }[];
}

const SCENARIOS: SolutionScenario[] = [
  {
    key: "collaboration",
    tabLabel: "Collaboration",
    tag: "Modern Workplace",
    title: "Connected Teams, Files & Business Email",
    recommendedTier: "Business Basic / Standard",
    recommendedHref: "/microsoft-365/microsoft-365-business-standard",
    recommendedLabel: "Explore Plan",
    workloads: [
      {
        appKey: "teams",
        name: "Microsoft Teams",
        detail: "Channels, HD meetings, chat & webinars",
        badge: "Core Hub",
      },
      {
        appKey: "exchange",
        name: "Exchange Online",
        detail: "50 GB custom-domain business mailbox",
        badge: "Email",
      },
      {
        appKey: "sharepoint",
        name: "SharePoint & OneDrive",
        detail: "1 TB cloud storage + governed team sites",
        badge: "1 TB / user",
      },
    ],
  },
  {
    key: "migration",
    tabLabel: "Migration",
    tag: "Zero-Disruption Cutover",
    title: "Email, Domain & Cloud Data Migration",
    recommendedTier: "Guided Deployment",
    recommendedHref: "/business-solutions#quote-form",
    recommendedLabel: "Request Quote",
    workloads: [
      {
        appKey: "exchange",
        name: "Mailbox Migration",
        detail: "Staged IMAP, Google & Exchange cutovers",
        badge: "Verified",
      },
      {
        appKey: "outlook",
        name: "Domain & DNS Setup",
        detail: "MX, SPF, DKIM & DMARC authentication",
        badge: "Deliverability",
      },
      {
        appKey: "onedrive",
        name: "File Transfer",
        detail: "Structured SharePoint & OneDrive permissions",
        badge: "Governed",
      },
    ],
  },
  {
    key: "ai",
    tabLabel: "AI & Copilot",
    tag: "AI Readiness",
    title: "Copilot & Workspace Productivity Readiness",
    recommendedTier: "Business Standard / Premium",
    recommendedHref:
      "/business-solutions?plan=microsoft-365-business-premium#quote-form",
    recommendedLabel: "Plan Readiness",
    workloads: [
      {
        appKey: "copilot",
        name: "Copilot Licensing",
        detail: "Prerequisite plan mapping & seat planning",
        badge: "Add-on Ready",
      },
      {
        appKey: "sharepoint",
        name: "Permission Hygiene",
        detail: "Governed SharePoint & OneDrive access",
        badge: "Governance",
      },
      {
        appKey: "office-apps",
        name: "Office & Teams AI",
        detail: "Drafting, analysis & meeting recaps",
        badge: "Productivity",
      },
    ],
  },
  {
    key: "security",
    tabLabel: "Security",
    tag: "Zero-Trust Defence",
    title: "Defender, Intune & Conditional Access",
    recommendedTier: "Business Premium",
    recommendedHref: "/microsoft-365/microsoft-365-business-premium",
    recommendedLabel: "Inspect Plan",
    workloads: [
      {
        appKey: "defender",
        name: "Defender for Business",
        detail: "Anti-ransomware, Safe Links & attachments",
        badge: "Threat Defence",
      },
      {
        appKey: "intune",
        name: "Microsoft Intune",
        detail: "Device compliance & remote selective wipe",
        badge: "MDM / MAM",
      },
      {
        appKey: "entra",
        name: "Entra ID P1 & Purview",
        detail: "Conditional Access, MFA & encryption",
        badge: "Identity & DLP",
      },
    ],
  },
];

export function HeroWorkspaceComposition() {
  const [activeKey, setActiveKey] = React.useState<ScenarioKey>("collaboration");
  const current = SCENARIOS.find((s) => s.key === activeKey) ?? SCENARIOS[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[560px]"
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#0078D4]/25 via-[#38BDF8]/10 to-transparent blur-2xl"
      />

      {/* Interactive Cloud Command Console */}
      <div
        aria-label="Interactive Microsoft 365 Solution Explorer"
        className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0F2544]/95 text-white shadow-[0_24px_60px_-15px_rgba(3,10,24,0.65)] backdrop-blur-md"
      >
        {/* Console topbar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#091830]/90 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0078D4]/25 text-[#7DD3FC] ring-1 ring-[#38BDF8]/30">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <span className="truncate text-xs font-semibold tracking-tight text-slate-100">
              Microsoft 365 Solution Explorer
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Interactive Preview
          </span>
        </div>

        {/* Console tabs */}
        <div
          role="tablist"
          aria-label="Choose a Microsoft 365 focus area"
          className="grid grid-cols-2 gap-1.5 border-b border-white/10 bg-[#0B1F3A]/80 p-2 sm:grid-cols-4"
        >
          {SCENARIOS.map((item) => {
            const active = item.key === activeKey;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveKey(item.key)}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer truncate",
                  active
                    ? "bg-[#0078D4] text-white shadow-sm ring-1 ring-[#60B4F7]/50"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                )}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Console body */}
        <div role="tabpanel" className="p-4 sm:p-5 space-y-3.5">
          <div>
            <span className="inline-flex rounded-md border border-[#38BDF8]/30 bg-[#0078D4]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
              {current.tag}
            </span>
            <h2 className="mt-1.5 font-display text-base font-bold leading-snug text-white sm:text-[17px]">
              {current.title}
            </h2>
          </div>

          {/* Workload stack */}
          <div className="space-y-2">
            {current.workloads.map((w) => (
              <div
                key={w.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 transition-colors hover:border-[#60B4F7]/35 hover:bg-white/[0.07]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AppGlyph appKey={w.appKey} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {w.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-300">
                      {w.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-white/12 bg-white/8 px-2 py-0.5 font-mono text-[10px] font-medium text-[#BAE6FD]">
                  {w.badge}
                </span>
              </div>
            ))}
          </div>

          {/* Clean footer strip */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="text-xs text-slate-300">
              Best fit:{" "}
              <strong className="font-semibold text-white">
                {current.recommendedTier}
              </strong>
            </span>
            <Link
              href={current.recommendedHref}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#7DD3FC] transition-colors hover:text-white"
            >
              {current.recommendedLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
