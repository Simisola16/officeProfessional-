import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Independent Reseller & Trademark Disclaimer",
  description: "Trademark ownership notice and independent reseller status disclosure.",
};

export default async function DisclaimerPage() {
  const { brand, credentials } = await getSiteBundle();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="enterprise-card p-7 sm:p-10 space-y-6 text-sm leading-relaxed text-[#263445]">
        <div className="border-b border-[#E9EEF5] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Compliance &amp; Disclosure
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#0B1F3A]">
            Independent Reseller &amp; Trademark Disclaimer
          </h1>
        </div>

        <p>{brand.trademarkDisclaimer}</p>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Trademark Ownership
          </h2>
          <p>
            All third-party product names referenced on this website—including Microsoft 365, Microsoft 365 Business Basic, Business Standard, Business Premium, Apps for Business, Personal, Family, Word, Excel, PowerPoint, Outlook, OneNote, Microsoft Teams, Exchange Online, SharePoint, OneDrive, Microsoft Defender, Microsoft Intune, Microsoft Entra, Microsoft Purview, Microsoft Loop, and Clipchamp—are used accurately and solely to identify those respective products and remain the property of Microsoft Corporation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Partnership &amp; Authorization Status
          </h2>
          {credentials.isVerifiedMicrosoftPartner && credentials.partnerBadgeText ? (
            <p>
              {brand.legalName} publishes the following verified credential:{" "}
              <strong>{credentials.partnerBadgeText}</strong>
              {credentials.partnerId ? ` (Identifier: ${credentials.partnerId})` : ""}.{" "}
              {credentials.verificationNote || ""}
            </p>
          ) : (
            <p>
              {brand.legalName} operates as an independent cloud solutions and licensing reseller and does not currently display an official Microsoft Partner authorization badge on this site. Should verified partner credentials be published in the future, they will appear explicitly alongside verifiable details.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
