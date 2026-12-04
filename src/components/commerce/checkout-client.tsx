"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  FileText,
  Lock,
  ShieldCheck,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { useCart } from "@/components/providers/cart-provider";
import { formatKobo } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function CheckoutClient({
  user,
  configuredProviders,
  companyName: brandName,
}: {
  user: SafeUser | null;
  configuredProviders: { paystack: boolean; flutterwave: boolean };
  companyName: string;
}) {
  const router = useRouter();
  const { cart, refreshCart } = useCart();

  const defaultProvider: "PAYSTACK" | "FLUTTERWAVE" | "MANUAL_INVOICE" =
    configuredProviders.paystack
      ? "PAYSTACK"
      : configuredProviders.flutterwave
      ? "FLUTTERWAVE"
      : "PAYSTACK";

  const [customerName, setCustomerName] = React.useState(user?.fullName || "");
  const [customerEmail, setCustomerEmail] = React.useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = React.useState(user?.phone || "");
  const [companyName, setCompanyName] = React.useState(user?.companyName || "");
  const [tenantDomain, setTenantDomain] = React.useState("");
  const [billingAddress, setBillingAddress] = React.useState("");
  const [billingCity, setBillingCity] = React.useState("");
  const [billingState, setBillingState] = React.useState("");
  const [billingCountry, setBillingCountry] = React.useState("United States");
  const [customerNotes, setCustomerNotes] = React.useState("");
  const [paymentProvider, setPaymentProvider] = React.useState<
    "PAYSTACK" | "FLUTTERWAVE" | "MANUAL_INVOICE"
  >(defaultProvider);
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (cart.items.length === 0) {
    return (
      <div className="enterprise-card p-10 text-center space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
          No items ready for checkout
        </h2>
        <p className="mx-auto max-w-md text-sm text-[#516275]">
          Add a priced Microsoft 365 plan to your cart first, or submit a
          business quote request for custom pricing.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/microsoft-365">Browse Plans</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/business-solutions#quote-form">Request a Quote</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isOnlineSelected = paymentProvider !== "MANUAL_INVOICE";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!acceptedTerms) {
      setError(
        "Please accept the Terms of Service and independent reseller fulfilment notice."
      );
      return;
    }

    setSubmitting(true);
    try {
      const mode = isOnlineSelected ? "pay" : "invoice_request";
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          companyName: companyName.trim() || null,
          tenantDomain: tenantDomain.trim() || null,
          billingAddress: billingAddress.trim() || null,
          billingCity: billingCity.trim() || null,
          billingState: billingState.trim() || null,
          billingCountry: billingCountry.trim() || "United States",
          customerNotes: customerNotes.trim() || null,
          paymentProvider,
          mode,
          acceptedTerms: true,
        }),
      });

      const data = (await res.json()) as {
        mode?: string;
        authorizationUrl?: string;
        redirectUrl?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Unable to submit order. Please review your details.");
        return;
      }

      if (data.mode === "pay" && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
        return;
      }

      if (data.mode === "invoice_request" && data.redirectUrl) {
        await refreshCart();
        router.push(data.redirectUrl);
        return;
      }

      setError("Unexpected checkout response. Please check your order history.");
    } catch {
      setError("Network error while initializing checkout. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
      noValidate
    >
      <div className="space-y-6 lg:col-span-7 xl:col-span-8">
        {!user ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] px-4 py-3 text-xs text-[#1E3A5F]">
            <span>
              Have a customer account? Sign in to pre-fill details and keep all
              subscriptions under your portal.
            </span>
            <Link
              href="/auth/login?next=/checkout"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Sign in
            </Link>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Customer info */}
        <div className="enterprise-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            1. Customer &amp; Tenant Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="co-name">Full Name *</Label>
              <Input
                id="co-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-email">Email Address *</Label>
              <Input
                id="co-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-phone">Phone Number *</Label>
              <Input
                id="co-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Your phone number"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-company">Company / Organization (Optional)</Label>
              <Input
                id="co-company"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Organization name"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="co-domain">
              Existing Domain or Microsoft 365 Tenant Domain (Optional)
            </Label>
            <Input
              id="co-domain"
              value={tenantDomain}
              onChange={(e) => setTenantDomain(e.target.value)}
              placeholder="e.g. company.com or company.onmicrosoft.com"
            />
            <p className="text-[11px] text-[#516275]">
              Helps our licensing team prepare accurate activation or onboarding
              instructions.
            </p>
          </div>
        </div>

        {/* Billing address */}
        <div className="enterprise-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            2. Billing Details (Optional)
          </h2>
          <div className="space-y-1.5">
            <Label htmlFor="co-addr">Street Address</Label>
            <Input
              id="co-addr"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Street address for invoicing"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="co-city">City</Label>
              <Input
                id="co-city"
                value={billingCity}
                onChange={(e) => setBillingCity(e.target.value)}
                placeholder="e.g. New York"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-state">State / Region</Label>
              <Input
                id="co-state"
                value={billingState}
                onChange={(e) => setBillingState(e.target.value)}
                placeholder="e.g. NY"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-country">Country</Label>
              <Input
                id="co-country"
                value={billingCountry}
                onChange={(e) => setBillingCountry(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="co-notes">Order or Onboarding Notes</Label>
            <Textarea
              id="co-notes"
              rows={3}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Specify if you need help with mailbox setup, migration, or invoice PO numbers..."
            />
          </div>
        </div>

        {/* Payment method */}
        <div className="enterprise-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              3. Payment Method
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
              <Lock className="h-3.5 w-3.5" />
              Server-verified
            </span>
          </div>

          <div className="space-y-3">
            {/* Paystack */}
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                paymentProvider === "PAYSTACK"
                  ? "border-[#0078D4] bg-[#EFF6FC]/60"
                  : "border-[#DCE4EE] bg-white hover:border-[#9EB4CC]"
              )}
            >
              <input
                type="radio"
                name="paymentProvider"
                value="PAYSTACK"
                checked={paymentProvider === "PAYSTACK"}
                onChange={() => setPaymentProvider("PAYSTACK")}
                className="mt-1 accent-[#0078D4]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[#0078D4]" />
                  <span className="text-sm font-semibold text-[#0B1F3A]">
                    Paystack (Card, Bank Transfer, USSD)
                  </span>
                  <Badge variant="default">Instant Checkout</Badge>
                </div>
                <p className="mt-1 text-xs text-[#516275]">
                  Initialized securely server-side and verified via Paystack API
                  &amp; signed webhooks.
                </p>
              </div>
            </label>

            {/* Flutterwave */}
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                paymentProvider === "FLUTTERWAVE"
                  ? "border-[#0078D4] bg-[#EFF6FC]/60"
                  : "border-[#DCE4EE] bg-white hover:border-[#9EB4CC]"
              )}
            >
              <input
                type="radio"
                name="paymentProvider"
                value="FLUTTERWAVE"
                checked={paymentProvider === "FLUTTERWAVE"}
                onChange={() => setPaymentProvider("FLUTTERWAVE")}
                className="mt-1 accent-[#0078D4]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[#0078D4]" />
                  <span className="text-sm font-semibold text-[#0B1F3A]">
                    Flutterwave (Card, Bank Transfer)
                  </span>
                  <Badge variant="default">Instant Checkout</Badge>
                </div>
                <p className="mt-1 text-xs text-[#516275]">
                  Server-initialized hosted checkout verified directly against
                  the Flutterwave verification endpoint.
                </p>
              </div>
            </label>

            {/* Manual invoice / bank settlement request */}
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                paymentProvider === "MANUAL_INVOICE"
                  ? "border-[#0078D4] bg-[#EFF6FC]/60"
                  : "border-[#DCE4EE] bg-white hover:border-[#9EB4CC]"
              )}
            >
              <input
                type="radio"
                name="paymentProvider"
                value="MANUAL_INVOICE"
                checked={paymentProvider === "MANUAL_INVOICE"}
                onChange={() => setPaymentProvider("MANUAL_INVOICE")}
                className="mt-1 accent-[#0078D4]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <FileText className="h-4 w-4 text-[#0B1F3A]" />
                  <span className="text-sm font-semibold text-[#0B1F3A]">
                    Save Order &amp; Request Official Invoice
                  </span>
                  <Badge variant="info">Invoice Billing</Badge>
                </div>
                <p className="mt-1 text-xs text-[#516275]">
                  Ideal for corporate procurement teams paying by purchase order
                  or bank transfer. Order is processed once settlement is
                  confirmed.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Right Summary */}
      <aside className="enterprise-card p-6 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Order Summary
          </h2>
          <Link
            href="/cart"
            className="text-xs font-semibold text-[#0078D4] hover:underline"
          >
            Edit cart
          </Link>
        </div>

        <ul className="divide-y divide-[#E9EEF5] text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="py-3 first:pt-0 flex justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[#0B1F3A]">{item.name}</p>
                <p className="text-xs text-[#516275]">
                  {item.quantity} {item.quantity === 1 ? "seat" : "seats"} ·{" "}
                  {item.billingCycle === "ANNUAL" ? "Annual" : "Monthly"}
                </p>
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-[#0B1F3A]">
                {formatKobo(item.lineTotalKobo, item.currency)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-[#DCE4EE] pt-4 text-sm">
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
          <div className="flex justify-between border-t border-[#DCE4EE] pt-3 text-base font-bold text-[#0B1F3A]">
            <span>Total Due</span>
            <span className="tabular-nums">
              {formatKobo(cart.totalKobo, cart.currency)}
            </span>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DCE4EE] bg-[#F7F9FC] p-3 text-xs leading-relaxed text-[#435568]">
          <Checkbox
            checked={acceptedTerms}
            onCheckedChange={(v) => setAcceptedTerms(Boolean(v))}
            className="mt-0.5"
          />
          <span>
            I acknowledge that {brandName} is an independent reseller, that
            licenses are manually fulfilled after verified payment (not instant
            automated keys), and I agree to the{" "}
            <Link
              href="/legal/terms"
              target="_blank"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/legal/refund-policy"
              target="_blank"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Refund Policy
            </Link>
            .
          </span>
        </label>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="w-full"
        >
          <ShieldCheck className="h-4 w-4" />
          {submitting
            ? "Processing..."
            : isOnlineSelected
            ? `Pay ${formatKobo(cart.totalKobo, cart.currency)}`
            : "Submit Invoice Order Request"}
        </Button>

        <p className="text-center text-[11px] text-[#516275]">
          Order status updates strictly after server-side payment verification.
        </p>
      </aside>
    </form>
  );
}
