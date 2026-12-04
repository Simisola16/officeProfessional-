import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { getConfiguredPaymentProviders } from "@/lib/env";
import { CheckoutClient } from "@/components/commerce/checkout-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Complete your Microsoft 365 subscription order securely.",
};

export default async function CheckoutPage() {
  const [user, bundle] = await Promise.all([
    getCurrentUser(),
    getSiteBundle(),
  ]);
  const configuredProviders = getConfiguredPaymentProviders();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
          Secure Checkout
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold text-[#0B1F3A]">
          Complete your order
        </h1>
        <p className="mt-2 text-sm text-[#516275]">
          All pricing and payment confirmations are verified server-side.
        </p>
      </div>
      <CheckoutClient
        user={user}
        configuredProviders={configuredProviders}
        companyName={bundle.brand.companyName}
      />
    </div>
  );
}
