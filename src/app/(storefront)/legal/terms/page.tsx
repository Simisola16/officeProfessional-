import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Commercial terms governing orders, licensing fulfilment, and website use.",
};

export default async function TermsPage() {
  const { brand } = await getSiteBundle();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="enterprise-card p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-[#263445]">
        <div className="border-b border-[#E9EEF5] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Legal Documentation
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#0B1F3A]">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-[#516275]">
            {brand.legalName} — Customize with your business counsel before production launch.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">1. Independent Reseller Relationship</h2>
          <p>{brand.trademarkDisclaimer}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">2. Pricing &amp; Quotations</h2>
          <p>
            Published online prices are displayed in the specified currency (typically USD) and remain subject to change prior to order placement. Plans marked as &ldquo;Custom Quote&rdquo; require a written quotation confirming current rates, seat quantities, and subscription period prior to binding commitment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">3. Payment Verification &amp; Fulfilment</h2>
          <p>
            An online order is confirmed only after payment is successfully verified server-side via the configured payment gateway or after offline invoice settlement is confirmed by an authorized administrator. Licenses are not auto-issued on unverified client redirects. Activation instructions are supplied manually following order review.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">4. Microsoft Product Terms</h2>
          <p>
            Use of Microsoft 365 software and cloud services is additionally governed by Microsoft Corporation&apos;s own end-user license terms, online services terms, and acceptable use policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">5. Contact</h2>
          <p>
            Questions regarding these terms may be sent to{" "}
            <a href={`mailto:${brand.salesEmail}`} className="text-[#0078D4] font-medium hover:underline">
              {brand.salesEmail}
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
