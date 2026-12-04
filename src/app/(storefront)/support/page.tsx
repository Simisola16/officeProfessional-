import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  LifeBuoy,
  Mail,
  PackageSearch,
  Phone,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteBundle } from "@/lib/content";
import { getCurrentUser } from "@/lib/auth";
import { serializeFaq } from "@/lib/serializers";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { FaqLibrary } from "@/components/support/faq-library";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Support & Help Center",
  description:
    "Submit a Microsoft 365 technical support request, track an order, contact us via email, and browse frequently asked questions.",
};

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const sp = await searchParams;
  const initialOrder = sp.order?.trim().toUpperCase() || "";

  const [{ brand }, user, faqsRaw] = await Promise.all([
    getSiteBundle(),
    getCurrentUser(),
    prisma.faq.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const faqs = faqsRaw.map(serializeFaq);
  const whatsappUrl = brand.whatsappNumber
    ? `https://wa.me/${brand.whatsappNumber.replace(/\D/g, "")}`
    : null;

  return (
    <div className="pb-20">
      <section className="border-b border-[#DCE4EE] bg-white bg-enterprise-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
                Support Center
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
                Microsoft 365 Support &amp; FAQs
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#516275]">
                Need assistance with order activation, domain DNS records, email
                configuration, or subscription renewals? Open a tracked support
                ticket or browse our answers below.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" asChild>
                <Link href="/orders/track">
                  <PackageSearch className="h-4 w-4" />
                  Track an Order
                </Link>
              </Button>
              {whatsappUrl ? (
                <Button variant="secondary" asChild>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp Support
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Support request form */}
          <div className="lg:col-span-8">
            <div className="enterprise-card p-6 sm:p-8">
              <div className="mb-6 flex items-start gap-3 border-b border-[#E9EEF5] pb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                  <LifeBuoy className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                    Submit a support request
                  </h2>
                  <p className="mt-0.5 text-sm text-[#516275]">
                    Include your order number (if applicable) and domain name so
                    our team can resolve your ticket quickly.
                  </p>
                </div>
              </div>
              <EnquiryForm
                type="SUPPORT"
                initialOrderNumber={initialOrder}
                defaultUser={user}
              />
            </div>
          </div>

          {/* Helpful quick guide */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="enterprise-card p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                Direct Support Desk
              </h3>
              <div className="space-y-3 text-sm">
                <a
                  href={`mailto:${brand.supportEmail}`}
                  className="flex items-center gap-2.5 text-[#0078D4] hover:underline break-all"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  {brand.supportEmail}
                </a>
                {brand.phoneDisplay && brand.phoneHref ? (
                  <a
                    href={`tel:${brand.phoneHref}`}
                    className="flex items-center gap-2.5 text-[#263445] hover:text-[#0078D4]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#0078D4]" />
                    {brand.phoneDisplay}
                  </a>
                ) : null}
                {whatsappUrl && brand.whatsappDisplay ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-[#0F766E] font-medium hover:underline"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    {brand.whatsappDisplay}
                  </a>
                ) : null}
              </div>
              <p className="border-t border-[#E9EEF5] pt-3 text-xs text-[#516275]">
                Hours: {brand.businessHours}
              </p>
            </div>

            <div className="enterprise-card p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                Before opening a ticket
              </h3>
              <ul className="space-y-2.5 text-xs leading-relaxed text-[#435568]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
                  Have your order number handy (<code className="font-mono text-[11px] font-semibold text-[#0B1F3A]">ORD-...</code>) for fulfilment or billing requests.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
                  Do not share account passwords in support messages.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
                  Signed-in customers can view full reply history in their portal.
                </li>
              </ul>
              {user ? (
                <Button variant="outline" size="sm" asChild className="w-full mt-2">
                  <Link href="/account/support">
                    View My Tickets
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" asChild className="w-full mt-2">
                  <Link href="/auth/login?next=/account/support">
                    Sign In to View Tickets
                  </Link>
                </Button>
              )}
            </div>
          </aside>
        </div>

        {/* Full searchable FAQ library */}
        <div id="faqs" className="mt-16 scroll-mt-24 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
              Knowledge Base
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqLibrary faqs={faqs} />
        </div>
      </section>
    </div>
  );
}
