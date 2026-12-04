import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "Policy on order cancellations, refund eligibility, and subscription renewals.",
};

export default async function RefundPolicyPage() {
  const { brand } = await getSiteBundle();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="enterprise-card p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-[#263445]">
        <div className="border-b border-[#E9EEF5] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Legal Documentation
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#0B1F3A]">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-2 text-xs text-[#516275]">
            {brand.legalName} — Update specific cancellation windows to match your supplier terms.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">1. Orders Prior to Fulfilment</h2>
          <p>
            If you need to cancel or amend an order before licenses have been provisioned or activated, contact our support desk immediately with your order number.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">2. Activated Digital Subscriptions</h2>
          <p>
            Because cloud software subscriptions are provisioned for specific tenants and billing terms, refund and cancellation eligibility after activation follows the specific subscription terms disclosed on your product page, invoice, or written quotation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">3. Deployment &amp; Migration Services</h2>
          <p>
            Scope, milestones, and cancellation terms for custom deployment, DNS configuration, or data migration engagements are defined in your written project proposal prior to commencement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">4. Duplicate or Failed Payments</h2>
          <p>
            In the event of a verified duplicate gateway charge where an order was already settled, notify{" "}
            <a href={`mailto:${brand.supportEmail}`} className="text-[#0078D4] font-medium hover:underline">
              {brand.supportEmail}
            </a>{" "}
            with your order number and payment reference for prompt reconciliation.
          </p>
        </section>
      </div>
    </div>
  );
}
