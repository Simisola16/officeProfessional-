"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

type ScenarioKey = "collaboration" | "migration" | "ai" | "security";

interface SolutionScenario {
  key: ScenarioKey;
  tabLabel: string;
  apps: { name: string; icon: string }[];
  title: string;
  desc: string;
  stat1Val: string;
  stat1Label: string;
  stat2Val: string;
  stat2Label: string;
  footerText: string;
  footerLink: string;
  footerCta: string;
}

const SCENARIOS: SolutionScenario[] = [
  {
    key: "collaboration",
    tabLabel: "Collaboration",
    apps: [
      { name: "Microsoft Teams", icon: "/assets/icons/teams.svg" },
      { name: "SharePoint", icon: "/assets/icons/sharepoint.svg" },
      { name: "OneDrive", icon: "/assets/icons/onedrive.svg" },
    ],
    title: "Unified Hybrid Collaboration",
    desc: "Connect distributed teams with structured Teams channels, SharePoint intranets, and secure real-time co-authoring across every department.",
    stat1Val: "1 TB",
    stat1Label: "OneDrive cloud storage included per user",
    stat2Val: "300",
    stat2Label: "Users supported per Business tier suite",
    footerText: "Includes governance & user adoption",
    footerLink: "/microsoft-365",
    footerCta: "Explore plans",
  },
  {
    key: "migration",
    tabLabel: "Migration",
    apps: [
      { name: "Exchange Online", icon: "/assets/icons/exchange.svg" },
      { name: "OneDrive", icon: "/assets/icons/onedrive.svg" },
      { name: "Microsoft 365", icon: "/assets/icons/office-apps.svg" },
    ],
    title: "Zero-Disruption Cloud Migration",
    desc: "Securely transfer mailboxes, archives, and legacy file servers to Microsoft 365 with verified DNS and minimal operational disruption.",
    stat1Val: "50 GB",
    stat1Label: "Exchange Online mailbox per licensed user",
    stat2Val: "Staged",
    stat2Label: "Cutover planning for Exchange, Google & IMAP",
    footerText: "From Exchange, Google Workspace & IMAP",
    footerLink: "/business-solutions#quote-form",
    footerCta: "Scope migration",
  },
  {
    key: "ai",
    tabLabel: "AI & Copilot",
    apps: [
      { name: "Microsoft Copilot", icon: "/assets/icons/copilot.svg" },
      { name: "Microsoft 365", icon: "/assets/icons/office-apps.svg" },
      { name: "Microsoft Teams", icon: "/assets/icons/teams.svg" },
    ],
    title: "AI-Powered Workplace Readiness",
    desc: "Prepare SharePoint permissions, align prerequisite Microsoft 365 plans, and ready your tenant for Microsoft Copilot workflows.",
    stat1Val: "Base",
    stat1Label: "Eligible Business Standard & Premium plans",
    stat2Val: "Tenant",
    stat2Label: "Commercial data protection inside your org",
    footerText: "Readiness assessment & license mapping",
    footerLink: "/business-solutions?plan=microsoft-365-business-premium#quote-form",
    footerCta: "Book readiness review",
  },
  {
    key: "security",
    tabLabel: "Security",
    apps: [
      { name: "Defender", icon: "/assets/icons/defender.svg" },
      { name: "Intune", icon: "/assets/icons/intune.svg" },
      { name: "Exchange Online", icon: "/assets/icons/exchange.svg" },
    ],
    title: "Zero-Trust Endpoint & Data Protection",
    desc: "Harden identities, mobile devices, and business email with Conditional Access, Defender threat protection, and Intune management.",
    stat1Val: "MFA + CA",
    stat1Label: "Entra ID P1 identity & access controls",
    stat2Val: "MDM",
    stat2Label: "Remote device compliance & selective wipe",
    footerText: "Included in Microsoft 365 Business Premium",
    footerLink: "/microsoft-365/microsoft-365-business-premium",
    footerCta: "Inspect Business Premium",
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
      {/* Interactive Cloud Command Console */}
      <div
        aria-label="Interactive Microsoft 365 Solution Explorer"
        className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0F2544]/90 text-white shadow-[0_24px_60px_-15px_rgba(3,10,24,0.65)] backdrop-blur-md"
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
        <div key={current.key} role="tabpanel" className="p-4 sm:p-5 space-y-4">
          {/* App chips row */}
          <div className="flex flex-wrap gap-2">
            {current.apps.map((app) => (
              <span
                key={app.name}
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/8 px-2.5 py-1.5 text-xs font-medium text-slate-100"
              >
                <Image
                  src={app.icon}
                  alt={app.name}
                  width={18}
                  height={18}
                  unoptimized
                  className="h-[18px] w-[18px] shrink-0 object-contain"
                />
                <span>{app.name}</span>
              </span>
            ))}
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold leading-snug text-white">
              {current.title}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">
              {current.desc}
            </p>
          </div>

          {/* Two concise stat cards */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
              <strong className="block font-display text-xl font-extrabold tracking-tight text-[#7DD3FC]">
                {current.stat1Val}
              </strong>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-slate-300">
                {current.stat1Label}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
              <strong className="block font-display text-xl font-extrabold tracking-tight text-[#7DD3FC]">
                {current.stat2Val}
              </strong>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-slate-300">
                {current.stat2Label}
              </span>
            </div>
          </div>

          {/* Clean footer strip */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="text-xs text-slate-300">{current.footerText}</span>
            <Link
              href={current.footerLink}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#7DD3FC] transition-colors hover:text-white"
            >
              {current.footerCta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
