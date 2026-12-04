"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import type { ProductDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

export function ProductDetailPurchase({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem, loading } = useCart();

  const hasMonthly =
    product.monthlyPriceKobo !== null && product.monthlyPriceKobo > 0;
  const hasAnnual =
    product.annualPriceKobo !== null && product.annualPriceKobo > 0;
  const isConfigured =
    product.pricingStatus === "CONFIGURED" && (hasMonthly || hasAnnual);

  const [billingCycle, setBillingCycle] = React.useState<"MONTHLY" | "ANNUAL">(
    hasMonthly ? "MONTHLY" : "ANNUAL"
  );
  const [quantity, setQuantity] = React.useState(product.seatMinimum || 1);
  const [busy, setBusy] = React.useState(false);

  const activeUnitKobo =
    billingCycle === "ANNUAL"
      ? product.annualPriceKobo
      : product.monthlyPriceKobo;

  const subtotalKobo =
    activeUnitKobo !== null ? activeUnitKobo * quantity : null;

  const minSeats = product.seatMinimum || 1;
  const maxSeats = product.seatMaximum ?? 1000;

  const handleQtyInput = (val: string) => {
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed)) {
      setQuantity(minSeats);
      return;
    }
    setQuantity(Math.min(maxSeats, Math.max(minSeats, parsed)));
  };

  const handleAddToCart = async () => {
    setBusy(true);
    await addItem({
      productId: product.id,
      billingCycle,
      quantity,
      openDrawer: true,
    });
    setBusy(false);
  };

  const handleBuyNow = async () => {
    setBusy(true);
    const ok = await addItem({
      productId: product.id,
      billingCycle,
      quantity,
      openDrawer: false,
    });
    setBusy(false);
    if (ok) {
      router.push("/checkout");
    }
  };

  return (
    <div className="enterprise-card p-6 lg:sticky lg:top-24 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-[#516275]">
          SKU: {product.sku}
        </span>
        <Badge variant="default">{product.userLimitLabel}</Badge>
      </div>

      {isConfigured && activeUnitKobo !== null ? (
        <>
          {/* Billing cycle switcher */}
          {hasMonthly && hasAnnual ? (
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#DCE4EE] bg-[#F7F9FC] p-1">
              <button
                type="button"
                onClick={() => setBillingCycle("MONTHLY")}
                className={cn(
                  "rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer",
                  billingCycle === "MONTHLY"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275] hover:text-[#0B1F3A]"
                )}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("ANNUAL")}
                className={cn(
                  "rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer",
                  billingCycle === "ANNUAL"
                    ? "bg-white text-[#0078D4] shadow-xs"
                    : "text-[#516275] hover:text-[#0B1F3A]"
                )}
              >
                Annual Billing
              </button>
            </div>
          ) : (
            <div className="rounded-md border border-[#DCE4EE] bg-[#F7F9FC] px-3 py-2 text-xs font-medium text-[#516275]">
              Available period:{" "}
              <strong className="text-[#0B1F3A]">
                {billingCycle === "ANNUAL" ? "Annual" : "Monthly"} subscription
              </strong>
            </div>
          )}

          {/* Unit price */}
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] tabular-nums">
                {formatKobo(activeUnitKobo, product.currency)}
              </span>
              <span className="text-sm text-[#516275]">
                / license / {billingCycle === "ANNUAL" ? "year" : "month"}
              </span>
            </div>
          </div>

          {/* Seat selector */}
          <div className="space-y-2 border-t border-[#E9EEF5] pt-4">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="seat-qty"
                className="font-semibold text-[#0B1F3A]"
              >
                Number of licenses / seats
              </label>
              <span className="text-[#516275]">
                {product.seatMaximum
                  ? `Min ${minSeats} · Max ${product.seatMaximum}`
                  : `Min ${minSeats}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(minSeats, q - 1))}
                disabled={quantity <= minSeats}
                aria-label="Decrease licenses"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#0B1F3A] hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="seat-qty"
                type="number"
                min={minSeats}
                max={maxSeats}
                value={quantity}
                onChange={(e) => handleQtyInput(e.target.value)}
                className="h-10 flex-1 rounded-md border border-[#CBD6E2] bg-white text-center text-sm font-semibold tabular-nums text-[#0B1F3A] focus:border-[#0078D4] focus:outline-none focus:ring-2 focus:ring-[#0078D4]/20"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxSeats, q + 1))}
                disabled={quantity >= maxSeats}
                aria-label="Increase licenses"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#0B1F3A] hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Subtotal */}
          <div className="flex items-center justify-between rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] px-4 py-3 text-sm">
            <span className="font-medium text-[#516275]">Estimated total</span>
            <span className="font-display text-lg font-bold text-[#0B1F3A] tabular-nums">
              {formatKobo(subtotalKobo, product.currency)}
            </span>
          </div>

          <div className="space-y-2.5">
            <Button
              size="lg"
              className="w-full"
              disabled={busy || loading}
              onClick={handleBuyNow}
            >
              {busy ? "Processing..." : "Buy Now"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              disabled={busy || loading}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-4">
            <p className="font-display text-lg font-bold text-[#0B1F3A]">
              Custom Quote / Live Rate
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#263445]">
              Online pricing for <strong>{product.name}</strong> has not been
              published yet. Request a written quotation to confirm current USD
              monthly or annual rates and applicable subscription terms.
            </p>
          </div>

          <Button size="lg" asChild className="w-full">
            <Link
              href={`/business-solutions?plan=${encodeURIComponent(
                product.slug
              )}#quote-form`}
            >
              Request a Quote for This Plan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="w-full">
            <Link href="/contact">Talk to a Licensing Specialist</Link>
          </Button>
        </div>
      )}

      <div className="space-y-2 border-t border-[#E9EEF5] pt-4 text-xs leading-relaxed text-[#516275]">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
          <span>
            Orders are verified server-side and fulfilled manually with clear
            activation instructions sent to your email and customer portal.
          </span>
        </div>
        <p>
          Planning a deployment with domain setup or mailbox migration?{" "}
          <Link
            href={`/business-solutions?plan=${encodeURIComponent(
              product.slug
            )}#quote-form`}
            className="font-semibold text-[#0078D4] hover:underline"
          >
            Request a tailored quote
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
