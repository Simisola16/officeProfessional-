"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppGlyph } from "@/components/marketing/app-glyph";
import { cn } from "@/lib/utils";

type PreviewKey = "standard" | "premium" | "basic";

interface PlanPreview {
  key: PreviewKey;
  tabLabel: string;
  planName: string;
  slug: string;
  tierTag: string;
  userCap: string;
  mailbox: string;
  storage: string;
  security: string;
  apps: { key: string; name: string; access: string }[];
  checklist: string[];
}

const PREVIEWS: PlanPreview[] = [
  {
    key: "standard",
    tabLabel: "Business Standard",
    planName: "Microsoft 365 Business Standard",
    slug: "microsoft-365-business-standard",
    tierTag: "Desktop + Cloud",
    userCap: "Up to 300 users",
    mailbox: "50 GB Exchange",
    storage: "1 TB / user OneDrive",
    security: "MFA & EOP",
    apps: [
      { key: "word", name: "Word", access: "Desktop & Web" },
      { key: "excel", name: "Excel", access: "Desktop & Web" },
      { key: "powerpoint", name: "PowerPoint", access: "Desktop & Web" },
      { key: "outlook", name: "Outlook", access: "Desktop & Web" },
      { key: "teams", name: "Teams", access: "Meetings & Webinars" },
      { key: "sharepoint", name: "SharePoint", access: "Team Intranet" },
    ],
    checklist: [
      "Custom domain DNS & mailbox setup",
      "Desktop Office installs (up to 5 PCs/Macs)",
      "Guided post-payment activation support",
    ],
  },
  {
    key: "premium",
    tabLabel: "Business Premium",
    planName: "Microsoft 365 Business Premium",
    slug: "microsoft-365-business-premium",
    tierTag: "Advanced Security",
    userCap: "Up to 300 users",
    mailbox: "50 GB + Archive",
    storage: "1 TB / user OneDrive",
    security: "Defender + Intune",
    apps: [
      { key: "defender", name: "Defender", access: "Endpoint Defence" },
      { key: "intune", name: "Intune", access: "Device MDM/MAM" },
      { key: "entra", name: "Entra ID P1", access: "Conditional Access" },
      { key: "purview", name: "Purview", access: "DLP & Encryption" },
      { key: "teams", name: "Teams", access: "Meetings & Webinars" },
      { key: "outlook", name: "Outlook", access: "Desktop & Web" },
    ],
    checklist: [
      "Cyberthreat & ransomware defence enabled",
      "Remote laptop & mobile policy enforcement",
      "Sensitivity labels & encrypted messaging",
    ],
  },
  {
    key: "basic",
    tabLabel: "Business Basic",
    planName: "Microsoft 365 Business Basic",
    slug: "microsoft-365-business-basic",
    tierTag: "Cloud First",
    userCap: "Up to 300 users",
    mailbox: "50 GB Exchange",
    storage: "1 TB / user OneDrive",
    security: "MFA & EOP",
    apps: [
      { key: "exchange", name: "Exchange", access: "Custom Email" },
      { key: "teams", name: "Teams", access: "Chat & Video" },
      { key: "onedrive", name: "OneDrive", access: "1 TB Storage" },
      { key: "sharepoint", name: "SharePoint", access: "Shared Files" },
      { key: "word", name: "Word", access: "Web & Mobile" },
      { key: "excel", name: "Excel", access: "Web & Mobile" },
    ],
    checklist: [
      "Browser & mobile co-authoring ready",
      "Professional @yourcompany email hosting",
      "Zero desktop installation overhead",
    ],
  },
];

export function HeroWorkspaceComposition() {
  const [activeKey, setActiveKey] = React.useState<PreviewKey>("standard");
  const current = PREVIEWS.find((p) => p.key === activeKey) ?? PREVIEWS[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[580px]"
    >
      {/* Subtle architectural backdrop frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-2xl border border-[#C7E0F4]/60 bg-gradient-to-br from-[#EFF6FC]/90 via-white/40 to-[#E2ECF7]/60"
      />

      {/* Primary console surface */}
      <div className="relative overflow-hidden rounded-xl border border-[#CBD6E2] bg-white shadow-[0_8px_32px_-12px_rgba(11,31,58,0.18)]">
        {/* Window chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-[#1A3558] bg-[#0B1F3A] px-4 py-3 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
            <span className="truncate font-mono text-[11px] font-medium text-slate-200">
              workspace-blueprint · cloud-licensing
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#0078D4]/25 border border-[#60B4F7]/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
            <ShieldCheck className="h-3 w-3" />
            Plan Explorer
          </span>
        </div>

        {/* Interactive plan switcher */}
        <div
          role="tablist"
          aria-label="Preview Microsoft 365 workspace tiers"
          className="grid grid-cols-3 gap-1 border-b border-[#E2E8F0] bg-[#F7F9FC] p-1.5"
        >
          {PREVIEWS.map((item) => {
            const active = item.key === activeKey;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveKey(item.key)}
                className={cn(
                  "rounded-md px-2 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer truncate",
                  active
                    ? "bg-white text-[#0078D4] shadow-xs ring-1 ring-[#DCE4EE]"
                    : "text-[#516275] hover:text-[#0B1F3A]"
                )}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Dynamic workspace detail */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-flex rounded bg-[#EFF6FC] border border-[#C7E0F4] px-2 py-0.5 text-[10.5px] font-semibold text-[#005A9E]">
                {current.tierTag}
              </span>
              <h2 className="mt-1.5 font-display text-base font-bold text-[#0B1F3A] sm:text-[17px]">
                {current.planName}
              </h2>
            </div>
            <Link
              href={`/microsoft-365/${current.slug}`}
              className="inline-flex items-center gap-1 rounded-md border border-[#DCE4EE] bg-[#F7F9FC] px-2.5 py-1.5 text-xs font-semibold text-[#005A9E] transition-colors hover:border-[#0078D4] hover:bg-[#EFF6FC]"
            >
              Inspect plan
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 4 factual capability indicators */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#516275]">
                <Users className="h-3 w-3 text-[#0078D4]" />
                Scale
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0B1F3A]">
                {current.userCap}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#516275]">
                <Mail className="h-3 w-3 text-[#0078D4]" />
                Mailbox
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0B1F3A]">
                {current.mailbox}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#516275]">
                <Cloud className="h-3 w-3 text-[#0078D4]" />
                Storage
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0B1F3A]">
                {current.storage}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#516275]">
                <Lock className="h-3 w-3 text-[#0078D4]" />
                Security
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0B1F3A]">
                {current.security}
              </p>
            </div>
          </div>

          {/* Core workload tiles */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#516275]">
              Core Included Capabilities
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {current.apps.map((app) => (
                <div
                  key={app.key}
                  className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2"
                >
                  <AppGlyph appKey={app.key} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#0B1F3A]">
                      {app.name}
                    </p>
                    <p className="truncate text-[10.5px] text-[#516275]">
                      {app.access}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deployment & fulfilment summary */}
          <div className="rounded-lg border border-[#DCE4EE] bg-[#F7F9FC] p-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
              <span className="text-[11px] font-semibold text-[#0B1F3A]">
                Deployment &amp; Onboarding Readiness
              </span>
              <span className="font-mono text-[10px] font-medium text-[#0F766E]">
                Guided Fulfilment
              </span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {current.checklist.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs text-[#263445]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom architectural strip */}
      <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-[11.5px] text-[#516275] shadow-xs">
        <span className="font-medium text-[#0B1F3A]">
          Provisioning flow:
        </span>
        <span className="font-mono text-[11px] text-[#435568]">
          Select Plan → Order → Verify Payment → Activate → Support
        </span>
      </div>
    </motion.div>
  );
}
