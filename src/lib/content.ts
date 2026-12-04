import { prisma } from "@/lib/db";
import {
  DEFAULT_BRAND_CONFIG,
  DEFAULT_CLOSING_CTA,
  DEFAULT_CREDENTIALS_CONFIG,
  DEFAULT_HERO_CONTENT,
  DEFAULT_SITE_BUNDLE,
  DEFAULT_TRUST_PILLARS,
  DEFAULT_WHY_US_PILLARS,
  SITE_CONTENT_KEYS,
  type BrandConfig,
  type ClosingCtaContent,
  type CredentialsConfig,
  type HeroContent,
  type SiteBundle,
  type TrustPillar,
  type WhyUsPillar,
} from "@/config/brand";
import { serializePromotion, type PromotionDTO } from "@/lib/serializers";

export async function getSiteBundle(): Promise<SiteBundle> {
  if (!process.env.DATABASE_URL?.trim()) {
    return DEFAULT_SITE_BUNDLE;
  }
  try {
    const rows = await prisma.siteContent.findMany();
    const map = new Map<string, unknown>();
    for (const r of rows) {
      map.set(r.key, r.value);
    }

    const brandRaw = map.get(SITE_CONTENT_KEYS.BRAND) as Partial<BrandConfig> | undefined;
    const credentialsRaw = map.get(SITE_CONTENT_KEYS.CREDENTIALS) as
      | Partial<CredentialsConfig>
      | undefined;
    const heroRaw = map.get(SITE_CONTENT_KEYS.HERO) as Partial<HeroContent> | undefined;
    const trustRaw = map.get(SITE_CONTENT_KEYS.TRUST) as TrustPillar[] | undefined;
    const whyRaw = map.get(SITE_CONTENT_KEYS.WHY_US) as WhyUsPillar[] | undefined;
    const ctaRaw = map.get(SITE_CONTENT_KEYS.CLOSING_CTA) as
      | Partial<ClosingCtaContent>
      | undefined;

    return {
      brand: {
        ...DEFAULT_BRAND_CONFIG,
        ...(brandRaw ?? {}),
        socialLinks: {
          ...DEFAULT_BRAND_CONFIG.socialLinks,
          ...(brandRaw?.socialLinks ?? {}),
        },
      },
      credentials: {
        ...DEFAULT_CREDENTIALS_CONFIG,
        ...(credentialsRaw ?? {}),
      },
      hero: {
        ...DEFAULT_HERO_CONTENT,
        ...(heroRaw ?? {}),
      },
      trustPillars:
        Array.isArray(trustRaw) && trustRaw.length > 0
          ? trustRaw
          : DEFAULT_TRUST_PILLARS,
      whyUsPillars:
        Array.isArray(whyRaw) && whyRaw.length > 0 ? whyRaw : DEFAULT_WHY_US_PILLARS,
      closingCta: {
        ...DEFAULT_CLOSING_CTA,
        ...(ctaRaw ?? {}),
      },
    };
  } catch {
    return DEFAULT_SITE_BUNDLE;
  }
}

export async function getActiveBannerPromotion(): Promise<PromotionDTO | null> {
  if (!process.env.DATABASE_URL?.trim()) {
    return null;
  }
  try {
    const now = new Date();
    const promo = await prisma.promotion.findFirst({
      where: {
        isActive: true,
        showInBanner: true,
        AND: [
          {
            OR: [
              { startsAt: null },
              { startsAt: { isSet: false } },
              { startsAt: { lte: now } },
            ],
          },
          {
            OR: [
              { endsAt: null },
              { endsAt: { isSet: false } },
              { endsAt: { gte: now } },
            ],
          },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
    if (!promo) return null;
    if (promo.maxRedemptions !== null && promo.redemptionCount >= promo.maxRedemptions) {
      return null;
    }
    return serializePromotion(promo);
  } catch {
    return null;
  }
}
