"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { formatKobo } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function CartPageClient() {
  const { cart, loading, updateItem, removeItem, applyPromo, removePromo } =
    useCart();
  const [promoInput, setPromoInput] = React.useState("");
  const [promoMsg, setPromoMsg] = React.useState<{
    type: "error" | "ok";
    text: string;
  } | null>(null);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoMsg(null);
    const res = await applyPromo(promoInput.trim());
    if (!res.ok) {
      setPromoMsg({ type: "error", text: res.error || "Invalid code." });
    } else {
      setPromoMsg({ type: "ok", text: "Promotional discount applied." });
      setPromoInput("");
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="enterprise-card px-6 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#DCE4EE] bg-[#F7F9FC] text-[#516275]">
          <ShoppingCart className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#0B1F3A]">
          Your shopping cart is empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#516275]">
          Browse our Microsoft 365 catalogue to select plans with published
          pricing, or request a tailored business quote.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/microsoft-365">Browse Microsoft 365 Plans</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/business-solutions#quote-form">Request a Quote</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Items */}
      <div className="space-y-4 lg:col-span-8">
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="enterprise-card p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <Link
                href={`/microsoft-365/${item.slug}`}
                className="font-display text-base font-bold text-[#0B1F3A] hover:text-[#0078D4]"
              >
                {item.name}
              </Link>
              <p className="text-xs text-[#516275] tabular-nums">
                {formatKobo(item.unitPriceKobo, item.currency)} per license /{" "}
                {item.billingCycle === "ANNUAL" ? "year" : "month"}
              </p>

              {/* Billing switcher if both prices exist */}
              {item.hasMonthlyPrice && item.hasAnnualPrice ? (
                <div className="pt-1">
                  <div className="inline-flex rounded-md border border-[#CBD6E2] bg-[#F7F9FC] p-0.5 text-[11px]">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        updateItem(item.id, { billingCycle: "MONTHLY" })
                      }
                      className={cn(
                        "rounded px-2.5 py-1 font-semibold cursor-pointer",
                        item.billingCycle === "MONTHLY"
                          ? "bg-white text-[#0078D4] shadow-xs"
                          : "text-[#516275]"
                      )}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        updateItem(item.id, { billingCycle: "ANNUAL" })
                      }
                      className={cn(
                        "rounded px-2.5 py-1 font-semibold cursor-pointer",
                        item.billingCycle === "ANNUAL"
                          ? "bg-white text-[#0078D4] shadow-xs"
                          : "text-[#516275]"
                      )}
                    >
                      Annual
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="inline-flex items-center rounded-md border border-[#CBD6E2] bg-white">
                <button
                  type="button"
                  disabled={loading || item.quantity <= item.seatMinimum}
                  onClick={() =>
                    updateItem(item.id, { quantity: item.quantity - 1 })
                  }
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-11 text-center text-sm font-semibold tabular-nums text-[#0B1F3A]">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  disabled={
                    loading ||
                    (item.seatMaximum !== null &&
                      item.quantity >= item.seatMaximum)
                  }
                  onClick={() =>
                    updateItem(item.id, { quantity: item.quantity + 1 })
                  }
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-w-[110px] text-right">
                <p className="font-display text-base font-bold tabular-nums text-[#0B1F3A]">
                  {formatKobo(item.lineTotalKobo, item.currency)}
                </p>
                <p className="text-[11px] text-[#516275]">
                  {item.quantity} {item.quantity === 1 ? "seat" : "seats"}
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.name}`}
                className="rounded-md p-2 text-[#6B7C90] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary card */}
      <aside className="enterprise-card p-6 lg:col-span-4 space-y-5 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Order Summary
        </h2>

        {/* Promo code */}
        <div className="space-y-2 border-b border-[#E9EEF5] pb-4">
          {cart.promoCode && cart.discountKobo > 0 ? (
            <div className="flex items-center justify-between rounded-md border border-[#99F6E4] bg-[#F0FDFA] px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E]">
                <Tag className="h-3.5 w-3.5" />
                {cart.promoCode} ({cart.promoLabel})
              </span>
              <button
                type="button"
                onClick={removePromo}
                disabled={loading}
                aria-label="Remove promo code"
                className="text-[#0F766E] hover:text-[#0B1F3A] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <Input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Promo code"
                className="h-9 font-mono text-xs"
                aria-label="Promotional code"
              />
              <Button
                type="submit"
                variant="outline"
                size="sm"
                disabled={loading || !promoInput.trim()}
                className="h-9 shrink-0"
              >
                Apply
              </Button>
            </form>
          )}
          {promoMsg ? (
            <p
              className={cn(
                "text-xs",
                promoMsg.type === "error" ? "text-[#B91C1C]" : "text-[#0F766E]"
              )}
            >
              {promoMsg.text}
            </p>
          ) : null}
          {cart.promoError ? (
            <p className="text-xs text-[#B45309]">{cart.promoError}</p>
          ) : null}
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-[#516275]">
            <span>Total seats</span>
            <span className="tabular-nums font-medium text-[#0B1F3A]">
              {cart.totalSeats}
            </span>
          </div>
          <div className="flex justify-between text-[#516275]">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-[#0B1F3A]">
              {formatKobo(cart.subtotalKobo, cart.currency)}
            </span>
          </div>
          {cart.discountKobo > 0 ? (
            <div className="flex justify-between text-[#0F766E]">
              <span>Discount</span>
              <span className="tabular-nums font-medium">
                -{formatKobo(cart.discountKobo, cart.currency)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-[#DCE4EE] pt-3 text-base font-bold text-[#0B1F3A]">
            <span>Total</span>
            <span className="tabular-nums">
              {formatKobo(cart.totalKobo, cart.currency)}
            </span>
          </div>
        </div>

        <Button size="lg" asChild className="w-full">
          <Link href="/checkout">
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>

        <Button variant="outline" asChild className="w-full">
          <Link href="/microsoft-365">Continue Browsing</Link>
        </Button>

        <p className="text-[11px] leading-relaxed text-[#516275]">
          Final pricing is re-verified server-side at checkout. Licenses are
          fulfilled manually with guided activation instructions after verified
          payment.
        </p>
      </aside>
    </div>
  );
}
