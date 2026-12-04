"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  GitCompareArrows,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/lib/serializers";
import { ProductCard } from "@/components/marketing/product-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

export function CatalogueBrowser({
  initialProducts,
  categories,
}: {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [category, setCategory] = React.useState(
    searchParams.get("category") || "all"
  );
  const [query, setQuery] = React.useState(searchParams.get("q") || "");
  const [billing, setBilling] = React.useState<"MONTHLY" | "ANNUAL">(
    searchParams.get("billing")?.toUpperCase() === "ANNUAL"
      ? "ANNUAL"
      : "MONTHLY"
  );
  const [minPrice, setMinPrice] = React.useState(
    searchParams.get("minPrice") || ""
  );
  const [maxPrice, setMaxPrice] = React.useState(
    searchParams.get("maxPrice") || ""
  );
  const [includeUnconfigured, setIncludeUnconfigured] = React.useState(
    searchParams.get("includeUnconfigured") !== "false"
  );
  const [sort, setSort] = React.useState(searchParams.get("sort") || "featured");
  const [compareSlugs, setCompareSlugs] = React.useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  // Sync URL query params lightly on changes
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (category && category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    if (billing === "ANNUAL") params.set("billing", "annual");
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (!includeUnconfigured) params.set("includeUnconfigured", "false");
    if (sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `/microsoft-365?${qs}` : "/microsoft-365", {
      scroll: false,
    });
  }, [category, query, billing, minPrice, maxPrice, includeUnconfigured, sort, router]);

  const hasAnyPriced = initialProducts.some(
    (p) => p.pricingStatus === "CONFIGURED"
  );
  const hasAnyUnconfigured = initialProducts.some(
    (p) => p.pricingStatus === "UNCONFIGURED"
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const minVal = minPrice.trim() ? Number(minPrice.replace(/,/g, "")) * 100 : null;
    const maxVal = maxPrice.trim() ? Number(maxPrice.replace(/,/g, "")) * 100 : null;

    const list = initialProducts.filter((p) => {
      if (category !== "all" && p.category?.slug !== category) return false;
      if (!includeUnconfigured && p.pricingStatus !== "CONFIGURED") return false;

      if (q) {
        const haystack = [
          p.name,
          p.shortDescription,
          p.fullDescription,
          p.targetAudience,
          p.sku,
          p.mailboxSummary,
          p.storageSummary,
          p.securitySummary,
          ...p.keyFeatures,
          ...p.includedApps.map((a) => a.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (
        (minVal !== null && Number.isFinite(minVal)) ||
        (maxVal !== null && Number.isFinite(maxVal))
      ) {
        const candidate =
          billing === "ANNUAL"
            ? p.annualPriceKobo ?? p.monthlyPriceKobo
            : p.monthlyPriceKobo ?? p.annualPriceKobo;
        if (candidate === null) return false;
        if (minVal !== null && Number.isFinite(minVal) && candidate < minVal)
          return false;
        if (maxVal !== null && Number.isFinite(maxVal) && candidate > maxVal)
          return false;
      }

      return true;
    });

    const getSortPrice = (p: ProductDTO) =>
      billing === "ANNUAL"
        ? p.annualPriceKobo ?? p.monthlyPriceKobo
        : p.monthlyPriceKobo ?? p.annualPriceKobo;

    return [...list].sort((a, b) => {
      if (sort === "name_asc") return a.name.localeCompare(b.name);
      if (sort === "price_asc") {
        const pa = getSortPrice(a);
        const pb = getSortPrice(b);
        if (pa === null && pb === null) return a.sortOrder - b.sortOrder;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      }
      if (sort === "price_desc") {
        const pa = getSortPrice(a);
        const pb = getSortPrice(b);
        if (pa === null && pb === null) return a.sortOrder - b.sortOrder;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      }
      return a.sortOrder - b.sortOrder;
    });
  }, [
    initialProducts,
    category,
    query,
    billing,
    minPrice,
    maxPrice,
    includeUnconfigured,
    sort,
  ]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) {
        toast({
          title: "Compare up to 4 plans",
          description: "Remove a selected plan before adding another.",
          tone: "info",
        });
        return prev;
      }
      return [...prev, slug];
    });
  };

  const resetFilters = () => {
    setCategory("all");
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setIncludeUnconfigured(true);
    setSort("featured");
  };

  const hasActiveFilters =
    category !== "all" ||
    query.trim() !== "" ||
    minPrice.trim() !== "" ||
    maxPrice.trim() !== "" ||
    !includeUnconfigured ||
    sort !== "featured";

  return (
    <div className="space-y-6">
      {/* Category tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-md border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
            category === "all"
              ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
              : "border-[#DCE4EE] bg-white text-[#263445] hover:border-[#9EB4CC]"
          )}
        >
          All Categories ({initialProducts.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={cn(
              "rounded-md border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
              category === cat.slug
                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                : "border-[#DCE4EE] bg-white text-[#263445] hover:border-[#9EB4CC]"
            )}
          >
            {cat.name}
            {typeof cat.productCount === "number" ? ` (${cat.productCount})` : ""}
          </button>
        ))}
      </div>

      {/* Filter toolbar */}
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 shadow-[0_1px_2px_rgba(11,31,58,0.03)] space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C90]" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plans, apps (Teams, Intune, Exchange)..."
              aria-label="Search Microsoft 365 products"
              className="pl-9 pr-8"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7C90] hover:text-[#0B1F3A] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Billing period toggle */}
            <div className="inline-flex rounded-md border border-[#CBD6E2] bg-[#F7F9FC] p-0.5">
              <button
                type="button"
                onClick={() => setBilling("MONTHLY")}
                className={cn(
                  "rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  billing === "MONTHLY"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275] hover:text-[#0B1F3A]"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("ANNUAL")}
                className={cn(
                  "rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  billing === "ANNUAL"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275] hover:text-[#0B1F3A]"
                )}
              >
                Annual
              </button>
            </div>

            {/* Sort */}
            <div className="w-[175px]">
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger aria-label="Sort products" className="h-9 text-xs">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured Order</SelectItem>
                  <SelectItem value="name_asc">Name (A – Z)</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Price Filters
            </Button>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 text-xs text-[#0078D4]"
                onClick={resetFilters}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            ) : null}
          </div>
        </div>

        {/* Expandable price filter row */}
        {filtersOpen ? (
          <div className="grid grid-cols-1 gap-4 border-t border-[#E9EEF5] pt-4 sm:grid-cols-3 sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="minPrice" className="text-xs">
                Min Price (USD / {billing === "ANNUAL" ? "year" : "month"})
              </Label>
              <Input
                id="minPrice"
                type="number"
                min="0"
                inputMode="decimal"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="e.g. 5"
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="maxPrice" className="text-xs">
                Max Price (USD / {billing === "ANNUAL" ? "year" : "month"})
              </Label>
              <Input
                id="maxPrice"
                type="number"
                min="0"
                inputMode="decimal"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 100"
                className="h-9"
              />
            </div>
            <div className="flex items-center gap-2.5 pb-1.5">
              <Switch
                id="includeUnconfigured"
                checked={includeUnconfigured}
                onCheckedChange={setIncludeUnconfigured}
              />
              <Label
                htmlFor="includeUnconfigured"
                className="text-xs font-medium text-[#263445] cursor-pointer"
              >
                Include quote-only plans
              </Label>
            </div>
          </div>
        ) : null}
      </div>

      {/* Pricing transparency banner when unconfigured plans exist */}
      {hasAnyUnconfigured ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] px-4 py-3 text-xs leading-relaxed text-[#1E3A5F]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
          <p>
            {hasAnyPriced
              ? "Some plans are currently priced by custom quote. Select Request Quote to obtain current USD licensing rates and terms."
              : "Catalogue prices and subscription terms are configured directly by administrators and are not auto-estimated. Select Request Quote on any plan for a written proposal."}
          </p>
        </div>
      ) : null}

      {/* Result count */}
      <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
        <span>
          Showing <strong className="text-[#0B1F3A]">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "plan" : "plans"}
        </span>
        <Link
          href="/compare"
          className="inline-flex items-center gap-1.5 font-semibold text-[#0078D4] hover:underline"
        >
          <GitCompareArrows className="h-3.5 w-3.5" />
          Side-by-side comparison
        </Link>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#DCE4EE] bg-white px-6 py-16 text-center">
          <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
            No matching Microsoft 365 plans
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#516275]">
            Try clearing your search term, adjusting your price filter, or
            including quote-only plans.
          </p>
          <Button variant="outline" onClick={resetFilters} className="mt-5">
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              billingCycle={billing}
              compareChecked={compareSlugs.includes(product.slug)}
              onToggleCompare={toggleCompare}
              highlight={product.slug === "microsoft-365-business-standard"}
            />
          ))}
        </div>
      )}

      {/* Sticky Compare tray */}
      {compareSlugs.length > 0 ? (
        <div className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col items-stretch justify-between gap-3 rounded-xl border border-[#1E3A5F] bg-[#0B1F3A] px-4 py-3 text-white shadow-2xl sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitCompareArrows className="h-4 w-4 shrink-0 text-[#60B4F7]" />
            <span className="truncate text-sm font-medium">
              {compareSlugs.length}{" "}
              {compareSlugs.length === 1 ? "plan" : "plans"} selected to compare
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCompareSlugs([])}
              className="text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Clear
            </Button>
            <Button size="sm" asChild>
              <Link
                href={`/compare?plans=${encodeURIComponent(
                  compareSlugs.join(",")
                )}`}
              >
                Compare Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
