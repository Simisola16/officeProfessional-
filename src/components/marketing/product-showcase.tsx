"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Info, SlidersHorizontal } from "lucide-react";
import type { ProductDTO } from "@/lib/serializers";
import { ProductCard } from "@/components/marketing/product-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "business" | "personal";

export function ProductShowcase({ products }: { products: ProductDTO[] }) {
  const [billingCycle, setBillingCycle] = React.useState<"MONTHLY" | "ANNUAL">(
    "MONTHLY"
  );
  const [tab, setTab] = React.useState<FilterTab>("all");

  const hasAnyConfigured = products.some((p) => p.pricingStatus === "CONFIGURED");
  const hasAnyUnconfigured = products.some(
    (p) => p.pricingStatus === "UNCONFIGURED"
  );

  const visible = products.filter((p) => {
    if (tab === "all") return true;
    const slug = p.category?.slug ?? "";
    if (tab === "personal") return slug === "personal-family";
    return slug !== "personal-family";
  });

  return (
    <div className="space-y-7">
      {/* Controls bar */}
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        {/* Audience filter pills */}
        <div
          role="tablist"
          aria-label="Filter Microsoft 365 plans by audience"
          className="inline-flex rounded-lg border border-[#DCE4EE] bg-white p-1 shadow-xs"
        >
          {(
            [
              { id: "all", label: `All Plans (${products.length})` },
              { id: "business", label: "Business & Apps" },
              { id: "personal", label: "Personal & Family" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "flex-1 sm:flex-none rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap",
                tab === item.id
                  ? "bg-[#0B1F3A] text-white"
                  : "text-[#516275] hover:text-[#0B1F3A]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Billing cycle switcher */}
        <div className="inline-flex items-center self-start sm:self-auto rounded-lg border border-[#DCE4EE] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setBillingCycle("MONTHLY")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              billingCycle === "MONTHLY"
                ? "bg-[#EFF6FC] text-[#005A9E]"
                : "text-[#516275] hover:text-[#0B1F3A]"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("ANNUAL")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              billingCycle === "ANNUAL"
                ? "bg-[#EFF6FC] text-[#005A9E]"
                : "text-[#516275] hover:text-[#0B1F3A]"
            )}
          >
            Annual
          </button>
        </div>
      </div>

      {hasAnyUnconfigured ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] px-4 py-3 text-xs leading-relaxed text-[#1E3A5F]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
          <p>
            {hasAnyConfigured
              ? "Plans displaying Custom Quote do not yet have published online rates. Request a tailored quotation for live USD licensing and subscription terms."
              : "Live USD subscription rates and billing terms are managed directly by our team and published via the admin catalogue. Request a tailored quotation for any plan below to receive current pricing."}
          </p>
        </div>
      ) : null}

      {/* Product grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            billingCycle={billingCycle}
            highlight={product.slug === "microsoft-365-business-standard"}
          />
        ))}
      </div>

      {/* Bottom utility strip */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-[#DCE4EE] bg-white px-6 py-4 sm:flex-row">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4] sm:flex">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0B1F3A]">
              Not sure which Microsoft 365 edition fits your team?
            </p>
            <p className="text-xs text-[#516275]">
              Compare apps, email capacity, storage, device limits, and security side by side.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <Link href="/compare">Compare All Plans</Link>
          </Button>
          <Button variant="secondary" size="sm" asChild>
            <Link href="/microsoft-365">
              Full Catalogue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
