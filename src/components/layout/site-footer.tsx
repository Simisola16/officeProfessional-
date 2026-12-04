import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { BrandConfig, CredentialsConfig } from "@/config/brand";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  LinkedInIcon,
  WhatsAppIcon,
  XSocialIcon,
} from "@/components/layout/social-icons";

export function SiteFooter({
  brand,
  credentials,
}: {
  brand: BrandConfig;
  credentials: CredentialsConfig;
}) {
  const year = new Date().getFullYear();
  const whatsappUrl = brand.whatsappNumber
    ? `https://wa.me/${brand.whatsappNumber.replace(/\D/g, "")}`
    : null;

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-[#1A3558]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo companyName={brand.companyName} inverted />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300/90">
              {brand.description}
            </p>
            {credentials.isVerifiedMicrosoftPartner && credentials.partnerBadgeText ? (
              <div className="inline-flex flex-col rounded-md border border-[#38BDF8]/30 bg-[#132B4C] px-3 py-2 text-xs text-slate-100">
                <span className="font-semibold text-[#7DD3FC]">
                  {credentials.partnerBadgeText}
                </span>
                {credentials.partnerId ? (
                  <span className="font-mono text-[11px] text-slate-300">
                    ID: {credentials.partnerId}
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="inline-flex items-center rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                Independent Cloud Solutions &amp; Licensing Reseller
              </p>
            )}
            <div className="flex items-center gap-2.5 pt-1">
              {brand.socialLinks.linkedin ? (
                <a
                  href={brand.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#0078D4] hover:bg-[#0078D4] hover:text-white"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
              ) : null}
              {brand.socialLinks.twitter ? (
                <a
                  href={brand.socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#0078D4] hover:bg-[#0078D4] hover:text-white"
                >
                  <XSocialIcon className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Support"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                </a>
              ) : null}
              <a
                href={`mailto:${brand.supportEmail}`}
                aria-label="Email Support"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#0078D4] hover:bg-[#0078D4] hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Plans */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              Microsoft 365
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/microsoft-365" className="hover:text-white transition-colors">
                  All Plans
                </Link>
              </li>
              <li>
                <Link
                  href="/microsoft-365/microsoft-365-business-basic"
                  className="hover:text-white transition-colors"
                >
                  Business Basic
                </Link>
              </li>
              <li>
                <Link
                  href="/microsoft-365/microsoft-365-business-standard"
                  className="hover:text-white transition-colors"
                >
                  Business Standard
                </Link>
              </li>
              <li>
                <Link
                  href="/microsoft-365/microsoft-365-business-premium"
                  className="hover:text-white transition-colors"
                >
                  Business Premium
                </Link>
              </li>
              <li>
                <Link
                  href="/microsoft-365/microsoft-365-apps-for-business"
                  className="hover:text-white transition-colors"
                >
                  Apps for Business
                </Link>
              </li>
              <li>
                <Link
                  href="/microsoft-365?category=personal-family"
                  className="hover:text-white transition-colors"
                >
                  Personal &amp; Family
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition-colors">
                  Compare Plans
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Solutions */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              Solutions &amp; Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/business-solutions"
                  className="hover:text-white transition-colors"
                >
                  Business Solutions
                </Link>
              </li>
              <li>
                <Link
                  href="/business-solutions#quote-form"
                  className="hover:text-white transition-colors"
                >
                  Request a Quote
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-white transition-colors">
                  Support &amp; FAQs
                </Link>
              </li>
              <li>
                <Link href="/orders/track" className="hover:text-white transition-colors">
                  Track an Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Customer Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              Contact &amp; Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#60B4F7]" />
                <div className="space-y-1">
                  <a
                    href={`mailto:${brand.salesEmail}`}
                    className="block py-0.5 hover:text-white transition-colors break-all"
                  >
                    {brand.salesEmail}
                  </a>
                  <a
                    href={`mailto:${brand.supportEmail}`}
                    className="block py-0.5 text-xs text-slate-300 hover:text-white transition-colors break-all"
                  >
                    {brand.supportEmail}
                  </a>
                </div>
              </li>
              {brand.phoneDisplay && brand.phoneHref ? (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#60B4F7]" />
                  <a
                    href={`tel:${brand.phoneHref}`}
                    className="hover:text-white transition-colors"
                  >
                    {brand.phoneDisplay}
                  </a>
                </li>
              ) : null}
              {whatsappUrl && brand.whatsappDisplay ? (
                <li className="flex items-start gap-2.5">
                  <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp: {brand.whatsappDisplay}
                  </a>
                </li>
              ) : null}
              {brand.officeAddress ? (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#60B4F7]" />
                  <span>{brand.officeAddress}</span>
                </li>
              ) : null}
            </ul>
            <p className="mt-4 text-xs text-slate-400">{brand.businessHours}</p>
          </div>
        </div>

        {/* Independent reseller disclaimer */}
        <div className="mt-12 rounded-lg border border-white/10 bg-[#102847]/70 p-4 text-xs leading-relaxed text-slate-300/90">
          {brand.trademarkDisclaimer}
        </div>

        {/* Legal bottom bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {brand.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/legal/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/legal/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link
              href="/legal/refund-policy"
              className="hover:text-white transition-colors"
            >
              Refund Policy
            </Link>
            <Link
              href="/legal/disclaimer"
              className="hover:text-white transition-colors"
            >
              Trademark Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
