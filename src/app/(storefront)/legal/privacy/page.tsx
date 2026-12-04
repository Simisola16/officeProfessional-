import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, protect, and process personal and business information.",
};

export default async function PrivacyPolicyPage() {
  const { brand } = await getSiteBundle();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="enterprise-card p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-[#263445]">
        <div className="border-b border-[#E9EEF5] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Legal Documentation
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#0B1F3A]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#516275]">
            Applies to {brand.legalName} — Review with qualified legal counsel before public commercial launch.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">1. Information We Collect</h2>
          <p>
            When you create an account, place an order, request a quotation, or submit a contact or support enquiry, we collect only the information required to deliver our services: full name, email address, phone number, optional company name, optional domain name, billing address, order details, and support correspondence.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">2. Payment Data Security</h2>
          <p>
            Online card and bank transactions are processed directly by our configured third-party payment gateway providers (such as Paystack or Flutterwave). We do not store raw payment card numbers or CVV codes on our servers. We store only transaction references, verification timestamps, amounts, and status logs returned by server-side gateway verification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">3. How We Use Information</h2>
          <p>
            We process your information to fulfill Microsoft 365 licensing orders, send transactional receipts and activation instructions, respond to quotes and support tickets, prevent unauthorized access or fraud, and maintain accounting and audit records in line with applicable data protection obligations (including the Nigeria Data Protection Act where applicable).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">4. Account Security &amp; Cookies</h2>
          <p>
            Passwords are stored using strong one-way bcrypt hashing. We use essential `HttpOnly` cookies strictly to maintain authenticated sessions and persistent shopping cart state.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">5. Your Rights &amp; Contact</h2>
          <p>
            To request access, correction, or deletion of your personal records, contact us at{" "}
            <a href={`mailto:${brand.supportEmail}`} className="text-[#0078D4] font-medium hover:underline">
              {brand.supportEmail}
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
