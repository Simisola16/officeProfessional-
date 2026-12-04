"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/lib/money";

export function CartDrawer() {
  const { cart, loading, drawerOpen, setDrawerOpen, updateItem, removeItem } =
    useCart();

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="w-full max-w-md p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-[#0078D4]" />
            Your Cart
            {cart.totalSeats > 0 ? (
              <Badge variant="default" className="tabular-nums">
                {cart.totalSeats} {cart.totalSeats === 1 ? "seat" : "seats"}
              </Badge>
            ) : null}
          </SheetTitle>
          <SheetDescription>
            Review selected Microsoft 365 subscriptions before checkout.
          </SheetDescription>
        </SheetHeader>

        {cart.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#DCE4EE] bg-[#F7F9FC] text-[#516275]">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-[#0B1F3A]">
              Your cart is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-[#516275]">
              Explore Microsoft 365 plans or request a custom licensing quote for
              your team.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 w-full max-w-xs">
              <Button asChild onClick={() => setDrawerOpen(false)}>
                <Link href="/microsoft-365">Browse Microsoft 365 Plans</Link>
              </Button>
              <Button
                variant="outline"
                asChild
                onClick={() => setDrawerOpen(false)}
              >
                <Link href="/business-solutions#quote-form">Request a Quote</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-[#E9EEF5]">
              {cart.items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/microsoft-365/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="font-display text-sm font-semibold text-[#0B1F3A] hover:text-[#0078D4]"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#516275]">
                        <Badge variant="neutral" className="text-[11px]">
                          {item.billingCycle === "ANNUAL" ? "Annual" : "Monthly"}
                        </Badge>
                        <span className="tabular-nums">
                          {formatKobo(item.unitPriceKobo, item.currency)} / seat
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded p-1.5 text-[#6B7C90] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-md border border-[#CBD6E2] bg-white">
                      <button
                        type="button"
                        disabled={loading || item.quantity <= item.seatMinimum}
                        onClick={() =>
                          updateItem(item.id, { quantity: item.quantity - 1 })
                        }
                        aria-label="Decrease seat quantity"
                        className="flex h-8 w-8 items-center justify-center text-[#263445] hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-semibold tabular-nums text-[#0B1F3A]">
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
                        aria-label="Increase seat quantity"
                        className="flex h-8 w-8 items-center justify-center text-[#263445] hover:bg-[#F1F5FA] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-[#0B1F3A]">
                      {formatKobo(item.lineTotalKobo, item.currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#DCE4EE] bg-[#F7F9FC] px-5 py-4 space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#516275]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#0B1F3A]">
                    {formatKobo(cart.subtotalKobo, cart.currency)}
                  </span>
                </div>
                {cart.discountKobo > 0 ? (
                  <div className="flex justify-between text-[#0F766E]">
                    <span>Promo ({cart.promoCode})</span>
                    <span className="tabular-nums font-medium">
                      -{formatKobo(cart.discountKobo, cart.currency)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-[#DCE4EE] pt-2 text-base font-bold text-[#0B1F3A]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatKobo(cart.totalKobo, cart.currency)}
                  </span>
                </div>
              </div>
              <p className="text-[11px] leading-snug text-[#516275]">
                Activation instructions are delivered after server-side payment
                verification and manual order review.
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button
                  variant="outline"
                  asChild
                  onClick={() => setDrawerOpen(false)}
                >
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button asChild onClick={() => setDrawerOpen(false)}>
                  <Link href="/checkout">
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
