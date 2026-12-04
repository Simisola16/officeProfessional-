"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ShoppingCart } from "lucide-react";
import type { ProductDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AppGlyph } from "@/components/marketing/app-glyph";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  billingCycle,
  compareChecked,
  onToggleCompare,
  highlight = false,
}: {
  product: ProductDTO;
  billingCycle: "MONTHLY" | "ANNUAL";
  compareChecked?: boolean;
  onToggleCompare?: (slug: string) => void;
  highlight?: boolean;
}) {
  const router = useRouter();
  const { addItem, loading } = useCart();
  const [busy, setBusy] = React.useState(false);

  const hasMonthly = product.monthlyPriceKobo !== null && product.monthlyPriceKobo > 0;
  const hasAnnual = product.annualPriceKobo !== null && product.annualPriceKobo > 0;

  const effectiveCycle: "MONTHLY" | "ANNUAL" =
    billingCycle === "ANNUAL"
      ? hasAnnual
        ? "ANNUAL"
        : "MONTHLY"
      : hasMonthly
      ? "MONTHLY"
      : "ANNUAL";

  const activePriceKobo =
    effectiveCycle === "ANNUAL"
      ? product.annualPriceKobo
      : product.monthlyPriceKobo;

  const isPriced =
    product.pricingStatus === "CONFIGURED" &&
    activePriceKobo !== null &&
    activePriceKobo > 0;

  const handleBuyNow = async () => {
    setBusy(true);
    const ok = await addItem({
      productId: product.id,
      billingCycle: effectiveCycle,
      quantity: product.seatMinimum,
      openDrawer: false,
    });
    setBusy(false);
    if (ok) {
      router.push("/checkout");
    }
  };

  const handleAddToCart = async () => {
    setBusy(true);
    await addItem({
      productId: product.id,
      billingCycle: effectiveCycle,
      quantity: product.seatMinimum,
      openDrawer: true,
    });
    setBusy(false);
  };

  const previewApps = product.includedApps.slice(0, 6);
  const topFeatures = product.keyFeatures.slice(0, 4);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-xl border bg-white p-6 transition-all duration-200",
        highlight
          ? "border-[#0078D4] shadow-[0_2px_8px_rgba(0,120,212,0.08),0_14px_30px_-14px_rgba(11,31,58,0.14)]"
          : "border-[#DCE4EE] shadow-[0_1px_2px_rgba(11,31,58,0.04),0_8px_24px_-14px_rgba(11,31,58,0.09)] hover:border-[#A8C3DF] hover:shadow-[0_2px_6px_rgba(11,31,58,0.06),0_16px_32px_-14px_rgba(11,31,58,0.14)]"
      )}
    >
      {highlight ? (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-[#0078D4]"
        />
      ) : null}

      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {product.badgeText ? (
            <Badge variant={highlight ? "default" : "neutral"}>
              {product.badgeText}
            </Badge>
          ) : null}
          <span className="text-[11px] font-medium text-[#516275]">
            {product.userLimitLabel}
          </span>
        </div>

        {onToggleCompare ? (
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium text-[#516275] hover:text-[#0B1F3A]">
            <Checkbox
              checked={Boolean(compareChecked)}
              onCheckedChange={() => onToggleCompare(product.slug)}
              aria-label={`Compare ${product.name}`}
            />
            <span>Compare</span>
          </label>
        ) : null}
      </div>

      {/* Product title & summary */}
      <div className="mt-3.5">
        <h3 className="font-display text-[19px] font-bold leading-snug text-[#0B1F3A]">
          <Link
            href={`/microsoft-365/${product.slug}`}
            className="hover:text-[#0078D4] transition-colors"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#516275]">
          {product.shortDescription}
        </p>
      </div>

      {/* Pricing block — strictly honest when UNCONFIGURED */}
      <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3.5">
        {isPriced ? (
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] tabular-nums">
                {formatKobo(activePriceKobo, product.currency)}
              </span>
              <span className="text-xs font-medium text-[#516275]">
                / {effectiveCycle === "ANNUAL" ? "year" : "month"}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-[#516275]">
              {effectiveCycle === "ANNUAL"
                ? "Annual subscription period (per license)"
                : "Monthly subscription period (per license)"}
              {billingCycle !== effectiveCycle
                ? ` · ${billingCycle.toLowerCase()} rate not set`
                : ""}
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[15px] font-bold text-[#0B1F3A]">
                Custom Quote
              </span>
              <Badge variant="outline" className="text-[10.5px]">
                Rate on request
              </Badge>
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-[#516275]">
              Monthly / annual subscription terms confirmed prior to order.
            </p>
          </div>
        )}
      </div>

      {/* App badges */}
      {previewApps.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {previewApps.map((app) => (
            <span
              key={app.key}
              title={`${app.name} (${
                app.tier === "desktop_web"
                  ? "Desktop, Web & Mobile"
                  : app.tier === "web_mobile"
                  ? "Web & Mobile"
                  : "Cloud Service"
              })`}
            >
              <AppGlyph appKey={app.key} size="sm" />
            </span>
          ))}
          {product.includedApps.length > 6 ? (
            <span className="inline-flex h-7 items-center rounded-md border border-[#DCE4EE] bg-[#F7F9FC] px-2 text-[11px] font-semibold text-[#516275]">
              +{product.includedApps.length - 6}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Key features */}
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#E9EEF5] pt-4 text-[13.5px] leading-snug text-[#263445]">
        {topFeatures.map((feat) => (
          <li key={feat} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2 pt-2">
        {isPriced ? (
          <div className="flex items-center gap-2">
            <Button
              className="flex-1"
              disabled={busy || loading}
              onClick={handleBuyNow}
            >
              {busy ? "Adding..." : "Buy Now"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              disabled={busy || loading}
              onClick={handleAddToCart}
              aria-label={`Add ${product.name} to cart`}
              title="Add to cart"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button asChild className="w-full">
            <Link href={`/business-solutions?plan=${encodeURIComponent(product.slug)}#quote-form`}>
              Request Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
        <Button variant="outline" asChild className="w-full">
          <Link href={`/microsoft-365/${product.slug}`}>View Details</Link>
        </Button>
      </div>
    </article>
  );
}
