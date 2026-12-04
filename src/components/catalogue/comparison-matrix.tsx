"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Minus, Table2, Columns2 } from "lucide-react";
import type { ProductDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface SpecRow {
  group: string;
  key: string;
  label: string;
  getValue: (p: ProductDTO) => string;
}

const SPEC_ROWS: SpecRow[] = [
  {
    group: "Overview & Licensing",
    key: "userLimit",
    label: "User limit",
    getValue: (p) => p.comparisonSpecs.userLimit || p.userLimitLabel,
  },
  {
    group: "Overview & Licensing",
    key: "category",
    label: "Edition category",
    getValue: (p) => p.category?.name || "Microsoft 365",
  },
  {
    group: "Applications Included",
    key: "desktopApps",
    label: "Desktop Office apps",
    getValue: (p) => p.comparisonSpecs.desktopApps || "—",
  },
  {
    group: "Applications Included",
    key: "webMobileApps",
    label: "Web & mobile Office apps",
    getValue: (p) => p.comparisonSpecs.webMobileApps || "—",
  },
  {
    group: "Applications Included",
    key: "extraTools",
    label: "Additional productivity tools",
    getValue: (p) => p.comparisonSpecs.extraTools || "—",
  },
  {
    group: "Email & Communication",
    key: "emailHosting",
    label: "Email functionality",
    getValue: (p) => p.comparisonSpecs.emailHosting || p.mailboxSummary,
  },
  {
    group: "Email & Communication",
    key: "customDomain",
    label: "Custom business domain",
    getValue: (p) => p.comparisonSpecs.customDomain || "—",
  },
  {
    group: "Email & Communication",
    key: "teamsMeetings",
    label: "Microsoft Teams",
    getValue: (p) => p.comparisonSpecs.teamsMeetings || "—",
  },
  {
    group: "Email & Communication",
    key: "teamsWebinars",
    label: "Webinar hosting",
    getValue: (p) => p.comparisonSpecs.teamsWebinars || "—",
  },
  {
    group: "Cloud Storage",
    key: "oneDriveStorage",
    label: "OneDrive storage",
    getValue: (p) => p.comparisonSpecs.oneDriveStorage || p.storageSummary,
  },
  {
    group: "Cloud Storage",
    key: "sharePoint",
    label: "SharePoint team sites",
    getValue: (p) => p.comparisonSpecs.sharePoint || "—",
  },
  {
    group: "Security & Device Capabilities",
    key: "defenderSecurity",
    label: "Threat protection",
    getValue: (p) => p.comparisonSpecs.defenderSecurity || p.securitySummary,
  },
  {
    group: "Security & Device Capabilities",
    key: "deviceManagement",
    label: "Device management",
    getValue: (p) => p.comparisonSpecs.deviceManagement || "—",
  },
  {
    group: "Security & Device Capabilities",
    key: "entraId",
    label: "Identity & access",
    getValue: (p) => p.comparisonSpecs.entraId || "—",
  },
  {
    group: "Security & Device Capabilities",
    key: "infoProtection",
    label: "Information protection",
    getValue: (p) => p.comparisonSpecs.infoProtection || "—",
  },
  {
    group: "Device Availability",
    key: "deviceInstalls",
    label: "Installations per user",
    getValue: (p) => p.comparisonSpecs.deviceInstalls || p.deviceCompatibility,
  },
];

function renderCellValue(val: string) {
  const lower = val.trim().toLowerCase();
  if (lower === "included") {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-[#0F766E]">
        <Check className="h-4 w-4 shrink-0" />
        Included
      </span>
    );
  }
  if (lower === "not included" || lower === "—") {
    return (
      <span className="inline-flex items-center gap-1 text-[#516275]">
        <Minus className="h-3.5 w-3.5 shrink-0" />
        {val}
      </span>
    );
  }
  return <span className="text-[#263445]">{val}</span>;
}

export function ComparisonMatrix({ products }: { products: ProductDTO[] }) {
  const searchParams = useSearchParams();
  const initialSelected = React.useMemo(() => {
    const raw = searchParams.get("plans");
    if (raw) {
      const requested = raw
        .split(",")
        .map((s) => s.trim())
        .filter((slug) => products.some((p) => p.slug === slug));
      if (requested.length >= 2) return requested;
      if (requested.length === 1) {
        const others = products
          .filter((p) => p.slug !== requested[0])
          .slice(0, 2)
          .map((p) => p.slug);
        return [requested[0], ...others];
      }
    }
    return products.map((p) => p.slug);
  }, [searchParams, products]);

  const [selectedSlugs, setSelectedSlugs] =
    React.useState<string[]>(initialSelected);
  const [billing, setBilling] = React.useState<"MONTHLY" | "ANNUAL">("MONTHLY");
  const [differencesOnly, setDifferencesOnly] = React.useState(false);

  // Mobile dedicated two-plan comparison picker
  const [mobilePlanA, setMobilePlanA] = React.useState<string>(
    initialSelected[0] || products[0]?.slug || ""
  );
  const [mobilePlanB, setMobilePlanB] = React.useState<string>(
    initialSelected[1] || products[1]?.slug || products[0]?.slug || ""
  );
  const [mobileView, setMobileView] = React.useState<"pair" | "full">("pair");

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        if (prev.length <= 2) return prev;
        return prev.filter((s) => s !== slug);
      }
      return [...prev, slug];
    });
  };

  const activeProducts = products.filter((p) => selectedSlugs.includes(p.slug));
  const planAObj = products.find((p) => p.slug === mobilePlanA) ?? products[0];
  const planBObj =
    products.find((p) => p.slug === mobilePlanB) ?? products[1] ?? products[0];

  const groups = Array.from(new Set(SPEC_ROWS.map((r) => r.group)));

  const renderPriceText = (p: ProductDTO) => {
    const price =
      billing === "ANNUAL"
        ? p.annualPriceKobo ?? p.monthlyPriceKobo
        : p.monthlyPriceKobo ?? p.annualPriceKobo;
    const period =
      billing === "ANNUAL"
        ? p.annualPriceKobo !== null
          ? "yr"
          : "mo"
        : p.monthlyPriceKobo !== null
        ? "mo"
        : "yr";
    if (p.pricingStatus === "CONFIGURED" && price !== null && price > 0) {
      return `${formatKobo(price, p.currency)} / ${period}`;
    }
    return "Custom quote";
  };

  if (products.length === 0) {
    return (
      <div className="enterprise-card p-10 text-center text-sm text-[#516275]">
        No active plans available to compare.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex rounded-md border border-[#CBD6E2] bg-[#F7F9FC] p-0.5">
              <button
                type="button"
                onClick={() => setBilling("MONTHLY")}
                className={cn(
                  "rounded px-3 py-1.5 text-xs font-semibold cursor-pointer",
                  billing === "MONTHLY"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275]"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("ANNUAL")}
                className={cn(
                  "rounded px-3 py-1.5 text-xs font-semibold cursor-pointer",
                  billing === "ANNUAL"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275]"
                )}
              >
                Annual
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="diff-only"
                checked={differencesOnly}
                onCheckedChange={setDifferencesOnly}
              />
              <Label
                htmlFor="diff-only"
                className="text-xs font-medium text-[#263445] cursor-pointer"
              >
                Show differences only
              </Label>
            </div>
          </div>

          {/* Mobile view mode switcher */}
          <div className="inline-flex lg:hidden rounded-md border border-[#CBD6E2] bg-[#F7F9FC] p-0.5 self-start">
            <button
              type="button"
              onClick={() => setMobileView("pair")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer",
                mobileView === "pair"
                  ? "bg-white text-[#0078D4] shadow-xs"
                  : "text-[#516275]"
              )}
            >
              <Columns2 className="h-3.5 w-3.5" />
              2-Plan View
            </button>
            <button
              type="button"
              onClick={() => setMobileView("full")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer",
                mobileView === "full"
                  ? "bg-white text-[#0078D4] shadow-xs"
                  : "text-[#516275]"
              )}
            >
              <Table2 className="h-3.5 w-3.5" />
              Full Matrix
            </button>
          </div>
        </div>

        {/* Desktop plan toggles */}
        <div className="hidden lg:block border-t border-[#E9EEF5] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-[#516275]">
              Plans shown:
            </span>
            {products.map((p) => {
              const selected = selectedSlugs.includes(p.slug);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleSlug(p.slug)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-[#0078D4] bg-[#EFF6FC] text-[#005A9E]"
                      : "border-[#DCE4EE] bg-white text-[#516275] hover:border-[#9EB4CC]"
                  )}
                >
                  {selected ? <Check className="h-3 w-3" /> : null}
                  {p.name.replace("Microsoft 365 ", "")}
                </button>
              );
            })}
            {selectedSlugs.length < products.length ? (
              <button
                type="button"
                onClick={() => setSelectedSlugs(products.map((p) => p.slug))}
                className="text-xs font-semibold text-[#0078D4] hover:underline ml-1 cursor-pointer"
              >
                Show all
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* MOBILE INTENTIONAL 2-PLAN SIDE-BY-SIDE VIEW (< lg) */}
      {mobileView === "pair" && planAObj && planBObj ? (
        <div className="lg:hidden space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#DCE4EE] bg-white p-3.5">
            <div className="space-y-1.5 min-w-0">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-[#516275]">
                Plan A
              </Label>
              <Select value={mobilePlanA} onValueChange={setMobilePlanA}>
                <SelectTrigger aria-label="Select Plan A to compare" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.slug}>
                      {p.name.replace("Microsoft 365 ", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="pt-1 font-display text-sm font-bold text-[#0B1F3A] tabular-nums">
                {renderPriceText(planAObj)}
              </p>
              <Button size="sm" variant="outline" asChild className="w-full text-xs">
                <Link href={`/microsoft-365/${planAObj.slug}`}>View Plan</Link>
              </Button>
            </div>

            <div className="space-y-1.5 min-w-0">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-[#516275]">
                Plan B
              </Label>
              <Select value={mobilePlanB} onValueChange={setMobilePlanB}>
                <SelectTrigger aria-label="Select Plan B to compare" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.slug}>
                      {p.name.replace("Microsoft 365 ", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="pt-1 font-display text-sm font-bold text-[#0B1F3A] tabular-nums">
                {renderPriceText(planBObj)}
              </p>
              <Button size="sm" variant="outline" asChild className="w-full text-xs">
                <Link href={`/microsoft-365/${planBObj.slug}`}>View Plan</Link>
              </Button>
            </div>
          </div>

          {groups.map((group) => {
            const rows = SPEC_ROWS.filter((r) => {
              if (r.group !== group) return false;
              if (!differencesOnly) return true;
              return r.getValue(planAObj) !== r.getValue(planBObj);
            });
            if (rows.length === 0) return null;
            return (
              <div
                key={group}
                className="overflow-hidden rounded-xl border border-[#DCE4EE] bg-white"
              >
                <div className="border-b border-[#DCE4EE] bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">
                  {group}
                </div>
                <div className="divide-y divide-[#E9EEF5]">
                  {rows.map((row) => (
                    <div key={row.key} className="p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-[#0B1F3A]">
                        {row.label}
                      </p>
                      <div className="grid grid-cols-2 gap-3 text-xs leading-snug">
                        <div className="rounded-md bg-[#F7F9FC] p-2.5 border border-[#E9EEF5]">
                          {renderCellValue(row.getValue(planAObj))}
                        </div>
                        <div className="rounded-md bg-[#F7F9FC] p-2.5 border border-[#E9EEF5]">
                          {renderCellValue(row.getValue(planBObj))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* FULL MATRIX (always visible on lg+, optional toggle on mobile) */}
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-[#DCE4EE] bg-white shadow-[0_1px_2px_rgba(11,31,58,0.04)]",
          mobileView === "pair" ? "hidden lg:block" : "block"
        )}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE4EE] bg-[#F7F9FC]">
                <th className="sticky left-0 z-10 w-[220px] min-w-[200px] border-r border-[#DCE4EE] bg-[#F7F9FC] p-4 align-bottom text-xs font-semibold uppercase tracking-wider text-[#516275]">
                  Capability
                </th>
                {activeProducts.map((p) => (
                  <th
                    key={p.id}
                    className="min-w-[185px] border-r border-[#E9EEF5] last:border-r-0 p-4 align-top"
                  >
                    {p.badgeText ? (
                      <Badge variant="default" className="mb-2 text-[10.5px]">
                        {p.badgeText}
                      </Badge>
                    ) : null}
                    <div className="font-display text-sm font-bold leading-snug text-[#0B1F3A]">
                      {p.name}
                    </div>
                    <div className="mt-2 font-display text-base font-bold text-[#0078D4] tabular-nums">
                      {renderPriceText(p)}
                    </div>
                    <div className="mt-3 flex flex-col gap-1.5">
                      <Button size="sm" asChild className="w-full text-xs">
                        <Link
                          href={
                            p.pricingStatus === "CONFIGURED"
                              ? `/microsoft-365/${p.slug}`
                              : `/business-solutions?plan=${encodeURIComponent(
                                  p.slug
                                )}#quote-form`
                          }
                        >
                          {p.pricingStatus === "CONFIGURED"
                            ? "Select Plan"
                            : "Request Quote"}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                      <Link
                        href={`/microsoft-365/${p.slug}`}
                        className="text-center text-[11.5px] font-medium text-[#516275] hover:text-[#0078D4]"
                      >
                        Full details
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const rows = SPEC_ROWS.filter((r) => {
                  if (r.group !== group) return false;
                  if (!differencesOnly) return true;
                  const unique = new Set(activeProducts.map((p) => r.getValue(p)));
                  return unique.size > 1;
                });
                if (rows.length === 0) return null;

                return (
                  <React.Fragment key={group}>
                    <tr>
                      <td
                        colSpan={activeProducts.length + 1}
                        className="border-y border-[#DCE4EE] bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                      >
                        {group}
                      </td>
                    </tr>
                    {rows.map((row) => (
                      <tr
                        key={row.key}
                        className="border-b border-[#E9EEF5] hover:bg-[#F7F9FC]/70"
                      >
                        <th
                          scope="row"
                          className="sticky left-0 z-10 border-r border-[#DCE4EE] bg-white px-4 py-3.5 text-xs font-semibold text-[#0B1F3A]"
                        >
                          {row.label}
                        </th>
                        {activeProducts.map((p) => (
                          <td
                            key={p.id}
                            className="border-r border-[#E9EEF5] last:border-r-0 px-4 py-3.5 text-xs leading-relaxed"
                          >
                            {renderCellValue(row.getValue(p))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
