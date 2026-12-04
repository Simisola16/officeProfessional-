import { NextResponse } from "next/server";
import { PricingStatus } from "@prisma/client";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { productUpsertSchema } from "@/lib/validators";
import { ngnToKobo } from "@/lib/money";
import { serializeProduct } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ products: products.map(serializeProduct) });
}

export async function POST(req: Request) {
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

  const parsed = productUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation error.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (!isValidObjectId(d.categoryId)) {
    return NextResponse.json(
      { error: "Selected category is invalid." },
      { status: 400 }
    );
  }
  const categoryExists = await prisma.category.findUnique({
    where: { id: d.categoryId },
    select: { id: true },
  });
  if (!categoryExists) {
    return NextResponse.json(
      { error: "Selected category does not exist." },
      { status: 400 }
    );
  }

  if (d.seatMaximum !== null && d.seatMaximum !== undefined && d.seatMaximum < d.seatMinimum) {
    return NextResponse.json(
      { error: "Maximum seats cannot be less than minimum seats." },
      { status: 400 }
    );
  }

  const monthlyKobo = ngnToKobo(d.monthlyPriceNgn);
  const annualKobo = ngnToKobo(d.annualPriceNgn);
  const hasPrice =
    (monthlyKobo !== null && monthlyKobo > 0n) ||
    (annualKobo !== null && annualKobo > 0n);

  try {
    const product = await prisma.product.create({
      data: {
        name: d.name,
        slug: d.slug,
        sku: d.sku,
        categoryId: d.categoryId,
        badgeText: d.badgeText || null,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        targetAudience: d.targetAudience,
        monthlyPriceKobo: monthlyKobo && monthlyKobo > 0n ? monthlyKobo : null,
        annualPriceKobo: annualKobo && annualKobo > 0n ? annualKobo : null,
        pricingStatus: hasPrice
          ? PricingStatus.CONFIGURED
          : PricingStatus.UNCONFIGURED,
        currency: d.currency,
        subscriptionTerms: d.subscriptionTerms || null,
        seatMinimum: d.seatMinimum,
        seatMaximum: d.seatMaximum ?? null,
        userLimitLabel: d.userLimitLabel,
        mailboxSummary: d.mailboxSummary,
        storageSummary: d.storageSummary,
        securitySummary: d.securitySummary,
        deviceCompatibility: d.deviceCompatibility,
        includedApps: d.includedApps,
        keyFeatures: d.keyFeatures,
        securityFeatures: d.securityFeatures,
        comparisonSpecs: d.comparisonSpecs,
        productFaqs: d.productFaqs,
        imageUrl: d.imageUrl || null,
        isFeatured: d.isFeatured,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      },
      include: { category: true },
    });

    await recordAuditLog({
      actorUserId: auth.user.id,
      action: "PRODUCT_CREATED",
      entityType: "Product",
      entityId: product.id,
      details: { name: product.name, slug: product.slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ product: serializeProduct(product) }, { status: 201 });
  } catch (err: unknown) {
    const code = getPrismaErrorCode(err);
    if (code === "P2002") {
      return NextResponse.json(
        { error: "A product with this slug or SKU already exists." },
        { status: 409 }
      );
    }
    throw err;
  }
}
