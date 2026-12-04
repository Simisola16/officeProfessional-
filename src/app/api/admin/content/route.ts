import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { safeOptionalUrlSchema, siteContentPatchSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

const brandValueSchema = z.object({
  companyName: z.string().trim().min(2).max(100),
  legalName: z.string().trim().min(2).max(140),
  shortName: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(4).max(200),
  description: z.string().trim().min(10).max(500),
  supportEmail: z.string().trim().email(),
  salesEmail: z.string().trim().email(),
  phoneDisplay: z.string().trim().max(50).nullable(),
  phoneHref: z.string().trim().max(40).nullable(),
  whatsappNumber: z.string().trim().max(30).nullable(),
  whatsappDisplay: z.string().trim().max(50).nullable(),
  officeAddress: z.string().trim().max(300).nullable(),
  businessHours: z.string().trim().max(150),
  socialLinks: z.object({
    linkedin: safeOptionalUrlSchema,
    twitter: safeOptionalUrlSchema,
  }),
  trademarkDisclaimer: z.string().trim().min(20).max(1200),
  defaultCurrency: z.enum(["USD", "NGN"]).default("USD"),
});

const credentialsValueSchema = z.object({
  isVerifiedMicrosoftPartner: z.boolean(),
  partnerBadgeText: z.string().trim().max(120).nullable(),
  partnerId: z.string().trim().max(80).nullable(),
  verificationNote: z.string().trim().max(400).nullable(),
});

const heroValueSchema = z.object({
  eyebrow: z.string().trim().min(2).max(100),
  headline: z.string().trim().min(4).max(160),
  supportingText: z.string().trim().min(10).max(450),
  primaryCtaLabel: z.string().trim().min(2).max(60),
  primaryCtaHref: safeOptionalUrlSchema.transform((v) => v || "/microsoft-365"),
  secondaryCtaLabel: z.string().trim().min(2).max(60),
  secondaryCtaHref: safeOptionalUrlSchema.transform((v) => v || "/contact"),
});

const trustValueSchema = z
  .array(
    z.object({
      title: z.string().trim().min(2).max(100),
      description: z.string().trim().min(5).max(300),
      icon: z.enum(["shield", "layers", "headphones", "building"]),
    })
  )
  .min(1)
  .max(6);

const whyUsValueSchema = z
  .array(
    z.object({
      title: z.string().trim().min(2).max(100),
      description: z.string().trim().min(5).max(350),
      highlights: z.array(z.string().trim().min(2).max(120)).max(6),
      icon: z.enum(["compass", "rocket", "lifeBuoy", "refresh"]),
    })
  )
  .min(1)
  .max(6);

const closingCtaSchema = z.object({
  headline: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(400),
  primaryLabel: z.string().trim().min(2).max(60),
  primaryHref: safeOptionalUrlSchema.transform((v) => v || "/microsoft-365"),
  secondaryLabel: z.string().trim().min(2).max(60),
  secondaryHref: safeOptionalUrlSchema.transform(
    (v) => v || "/business-solutions#quote-form"
  ),
});

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const bundle = await getSiteBundle();
  return NextResponse.json({ content: bundle });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const envelope = siteContentPatchSchema.safeParse(body);
  if (!envelope.success) {
    return NextResponse.json({ error: "Invalid content key." }, { status: 400 });
  }

  const { key, value } = envelope.data;
  const schemaMap = {
    brand: brandValueSchema,
    credentials: credentialsValueSchema,
    homepage_hero: heroValueSchema,
    homepage_trust: trustValueSchema,
    homepage_why_us: whyUsValueSchema,
    homepage_cta: closingCtaSchema,
  };

  const validated = schemaMap[key].safeParse(value);
  if (!validated.success) {
    return NextResponse.json(
      {
        error:
          validated.error.issues[0]?.message ||
          "Please verify all fields and URLs.",
      },
      { status: 400 }
    );
  }

  await prisma.siteContent.upsert({
    where: { key },
    update: {
      value: validated.data as unknown as object,
      updatedById: auth.user.id,
    },
    create: {
      key,
      value: validated.data as unknown as object,
      updatedById: auth.user.id,
    },
  });

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "SITE_CONTENT_UPDATED",
    entityType: "SiteContent",
    entityId: key,
    ipAddress: getClientIp(req),
  });

  const bundle = await getSiteBundle();
  return NextResponse.json({ content: bundle });
}
