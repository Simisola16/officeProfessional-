import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSiteBundle } from "@/lib/content";
import { getCurrentUser } from "@/lib/auth";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact our Microsoft 365 licensing and cloud solutions team via email or our online enquiry form.",
};

export default async function ContactPage() {
  const [{ brand }, user] = await Promise.all([
    getSiteBundle(),
    getCurrentUser(),
  ]);

  const whatsappUrl = brand.whatsappNumber
    ? `https://wa.me/${brand.whatsappNumber.replace(/\D/g, "")}`
    : null;

  return (
    <div className="pb-20">
      <section className="border-b border-[#DCE4EE] bg-white bg-enterprise-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
              Contact
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
              Talk to a Microsoft 365 specialist
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#516275]">
              Have a question about selecting a subscription, bulk licensing, or
              deployment services? Reach out using the details below or send us
              a direct message.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Channels sidebar */}
          <div className="space-y-4 lg:col-span-4">
            <div className="enterprise-card p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Direct Channels
              </h2>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-[#0B1F3A]">Email</p>
                  <a
                    href={`mailto:${brand.salesEmail}`}
                    className="block break-all text-[#0078D4] hover:underline"
                  >
                    {brand.salesEmail}
                  </a>
                  <a
                    href={`mailto:${brand.supportEmail}`}
                    className="block break-all text-xs text-[#516275] hover:text-[#0078D4]"
                  >
                    Support: {brand.supportEmail}
                  </a>
                </div>
              </div>

              {brand.phoneDisplay && brand.phoneHref ? (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-[#0B1F3A]">Phone</p>
                    <a
                      href={`tel:${brand.phoneHref}`}
                      className="text-[#263445] hover:text-[#0078D4]"
                    >
                      {brand.phoneDisplay}
                    </a>
                  </div>
                </div>
              ) : null}

              {whatsappUrl && brand.whatsappDisplay ? (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                    <WhatsAppIcon className="h-4 w-4" />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-[#0B1F3A]">
                      WhatsApp Support
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F766E] font-medium hover:underline"
                    >
                      {brand.whatsappDisplay}
                    </a>
                  </div>
                </div>
              ) : null}

              {brand.officeAddress ? (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#0078D4]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-[#0B1F3A]">Office</p>
                    <p className="text-[#516275]">{brand.officeAddress}</p>
                  </div>
                </div>
              ) : null}

              <div className="flex items-start gap-3 border-t border-[#E9EEF5] pt-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#516275]" />
                <p className="text-xs text-[#516275]">{brand.businessHours}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#C7E0F4] bg-[#EFF6FC] p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                Looking for technical help or a business quote?
              </h3>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" asChild className="justify-between bg-white">
                  <Link href="/support">
                    Open a Support Ticket
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="justify-between bg-white">
                  <Link href="/business-solutions#quote-form">
                    Request a Volume Quote
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-8">
            <div className="enterprise-card p-6 sm:p-8">
              <div className="mb-6 border-b border-[#E9EEF5] pb-4">
                <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                  Send an enquiry
                </h2>
                <p className="mt-1 text-sm text-[#516275]">
                  Complete the form below and a specialist will respond via
                  email or phone.
                </p>
              </div>
              <EnquiryForm type="CONTACT" defaultUser={user} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
