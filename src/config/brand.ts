export interface BrandConfig {
  companyName: string;
  legalName: string;
  shortName: string;
  tagline: string;
  description: string;
  supportEmail: string;
  salesEmail: string;
  phoneDisplay: string | null;
  phoneHref: string | null;
  whatsappNumber: string | null;
  whatsappDisplay: string | null;
  officeAddress: string | null;
  businessHours: string;
  socialLinks: {
    linkedin: string | null;
    twitter: string | null;
  };
  trademarkDisclaimer: string;
  defaultCurrency: string;
}

export interface CredentialsConfig {
  isVerifiedMicrosoftPartner: boolean;
  partnerBadgeText: string | null;
  partnerId: string | null;
  verificationNote: string | null;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  supportingText: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface TrustPillar {
  title: string;
  description: string;
  icon: "shield" | "layers" | "headphones" | "building";
}

export interface WhyUsPillar {
  title: string;
  description: string;
  highlights: string[];
  icon: "compass" | "rocket" | "lifeBuoy" | "refresh";
}

export interface ClosingCtaContent {
  headline: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

export interface SiteBundle {
  brand: BrandConfig;
  credentials: CredentialsConfig;
  hero: HeroContent;
  trustPillars: TrustPillar[];
  whyUsPillars: WhyUsPillar[];
  closingCta: ClosingCtaContent;
}

const envBrandName =
  process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Office Professionals";

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  companyName: envBrandName,
  legalName: envBrandName,
  shortName: envBrandName,
  tagline: "Microsoft 365 Licensing & Cloud Productivity Solutions",
  description:
    "Official Partner of Microsoft delivering Microsoft 365 licensing, business email setup, migration, cloud deployment, and ongoing technical support for individuals, growing teams, and enterprise organizations.",
  supportEmail: "support@officeprofessionals.example",
  salesEmail: "sales@officeprofessionals.example",
  phoneDisplay: null,
  phoneHref: null,
  whatsappNumber: null,
  whatsappDisplay: null,
  officeAddress: null,
  businessHours: "Monday – Friday, 8:00 AM – 6:00 PM",
  socialLinks: {
    linkedin: null,
    twitter: null,
  },
  trademarkDisclaimer: `${envBrandName} is an Official Partner of Microsoft delivering cloud solutions and Microsoft 365 licensing. Microsoft, Microsoft 365, Microsoft Teams, Exchange, SharePoint, OneDrive, Word, Excel, PowerPoint, Outlook, Intune, Defender, Entra, and Purview are registered trademarks of Microsoft Corporation.`,
  defaultCurrency: "USD",
};

export const DEFAULT_CREDENTIALS_CONFIG: CredentialsConfig = {
  isVerifiedMicrosoftPartner: true,
  partnerBadgeText: "Official Partner of Microsoft",
  partnerId: null,
  verificationNote:
    "Official Microsoft 365 Partner for cloud licensing, deployment, and technical support.",
};

export const DEFAULT_HERO_CONTENT: HeroContent = {
  eyebrow: "Microsoft 365 Cloud Solutions & Licensing",
  headline: "Power Your Business with Microsoft 365.",
  supportingText:
    "Discover the right Microsoft 365 solutions to help your team collaborate, communicate, secure information, and work smarter from anywhere.",
  primaryCtaLabel: "Explore Microsoft 365 Plans",
  primaryCtaHref: "/microsoft-365",
  secondaryCtaLabel: "Talk to a Specialist",
  secondaryCtaHref: "/contact",
};

export const DEFAULT_TRUST_PILLARS: TrustPillar[] = [
  {
    title: "Secure cloud productivity",
    description:
      "Modern workspace tooling designed around identity protection, multi-factor authentication, and reliable cloud data storage.",
    icon: "shield",
  },
  {
    title: "Flexible subscription options",
    description:
      "Select plans aligned to your team size with configurable monthly or annual billing cycles and straightforward seat scaling.",
    icon: "layers",
  },
  {
    title: "Expert deployment support",
    description:
      "Guided domain integration, business email configuration, tenant setup, data migration, and post-purchase assistance.",
    icon: "headphones",
  },
  {
    title: "Solutions for businesses of every size",
    description:
      "Tailored licensing guidance covering individual professionals, startups, growing SMEs, remote teams, and large organizations.",
    icon: "building",
  },
];

export const DEFAULT_WHY_US_PILLARS: WhyUsPillar[] = [
  {
    title: "Professional licensing guidance",
    description:
      "Match every department and user role to the exact Microsoft 365 plan they need—avoiding under-licensing gaps or unnecessary spend.",
    highlights: [
      "Clear side-by-side plan comparisons",
      "Right-sized seat recommendations",
      "Transparent business quotations",
    ],
    icon: "compass",
  },
  {
    title: "Deployment & migration assistance",
    description:
      "Move cleanly into Microsoft 365 without disrupting day-to-day operations, from DNS records to mailbox cutovers.",
    highlights: [
      "Custom domain & Exchange Online setup",
      "Email, OneDrive & SharePoint migration",
      "Microsoft Teams workspace rollouts",
    ],
    icon: "rocket",
  },
  {
    title: "Responsive technical support",
    description:
      "Reach a dedicated specialist through email or tracked support tickets when onboarding users or troubleshooting.",
    highlights: [
      "Tracked ticket history in your portal",
      "Clear guided activation instructions",
      "Direct escalation for workspace issues",
    ],
    icon: "lifeBuoy",
  },
  {
    title: "Subscription & renewal management",
    description:
      "Keep orders, seat counts, billing preferences, and renewal dates organized in one centralized customer account.",
    highlights: [
      "Manual verification before fulfilment",
      "Centralized order & invoice tracking",
      "Coordinated renewal planning",
    ],
    icon: "refresh",
  },
];

export const DEFAULT_CLOSING_CTA: ClosingCtaContent = {
  headline: "Ready to equip your team with Microsoft 365?",
  description:
    "Browse available Microsoft 365 plans, compare capabilities side by side, or request a tailored licensing and deployment quote for your organization.",
  primaryLabel: "Explore Microsoft 365 Plans",
  primaryHref: "/microsoft-365",
  secondaryLabel: "Request a Business Quote",
  secondaryHref: "/business-solutions#quote-form",
};

export const DEFAULT_SITE_BUNDLE: SiteBundle = {
  brand: DEFAULT_BRAND_CONFIG,
  credentials: DEFAULT_CREDENTIALS_CONFIG,
  hero: DEFAULT_HERO_CONTENT,
  trustPillars: DEFAULT_TRUST_PILLARS,
  whyUsPillars: DEFAULT_WHY_US_PILLARS,
  closingCta: DEFAULT_CLOSING_CTA,
};

export const MICROSOFT_ADMIN_CENTER_URL =
  process.env.NEXT_PUBLIC_MICROSOFT_ADMIN_CENTER_URL?.trim() ||
  "https://admin.microsoft.com";

export const SITE_CONTENT_KEYS = {
  BRAND: "brand",
  CREDENTIALS: "credentials",
  HERO: "homepage_hero",
  TRUST: "homepage_trust",
  WHY_US: "homepage_why_us",
  CLOSING_CTA: "homepage_cta",
} as const;
