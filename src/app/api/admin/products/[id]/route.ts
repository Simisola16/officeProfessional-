import { NextResponse } from "next/server";
import { PricingStatus } from "@prisma/client";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { productPatchSchema } from "@/lib/validators";
import { ngnToKobo } from "@/lib/money";
import { serializeProduct } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product: serializeProduct(product) });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = productPatchSchema.safeParse(body);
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
  if (d.categoryId !== undefined) {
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
  }
  const nextMonthly =
    d.monthlyPriceNgn !== undefined
      ? (() => {
          const val = ngnToKobo(d.monthlyPriceNgn);
          return val && val > 0n ? val : null;
        })()
      : existing.monthlyPriceKobo;

  const nextAnnual =
    d.annualPriceNgn !== undefined
      ? (() => {
          const val = ngnToKobo(d.annualPriceNgn);
          return val && val > 0n ? val : null;
        })()
      : existing.annualPriceKobo;

  const nextMin = d.seatMinimum ?? existing.seatMinimum;
  const nextMax = d.seatMaximum !== undefined ? d.seatMaximum : existing.seatMaximum;
  if (nextMax !== null && nextMax < nextMin) {
    return NextResponse.json(
      { error: "Maximum seats cannot be less than minimum seats." },
      { status: 400 }
    );
  }

  const hasPrice =
    (nextMonthly !== null && nextMonthly > 0n) ||
    (nextAnnual !== null && nextAnnual > 0n);

  try {
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.slug !== undefined ? { slug: d.slug } : {}),
        ...(d.sku !== undefined ? { sku: d.sku } : {}),
        ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
        ...(d.badgeText !== undefined ? { badgeText: d.badgeText || null } : {}),
        ...(d.shortDescription !== undefined
          ? { shortDescription: d.shortDescription }
          : {}),
        ...(d.fullDescription !== undefined
          ? { fullDescription: d.fullDescription }
          : {}),
        ...(d.targetAudience !== undefined
          ? { targetAudience: d.targetAudience }
          : {}),
        ...(d.currency !== undefined ? { currency: d.currency } : {}),
        ...(d.subscriptionTerms !== undefined
          ? { subscriptionTerms: d.subscriptionTerms || null }
          : {}),
        ...(d.seatMinimum !== undefined ? { seatMinimum: d.seatMinimum } : {}),
        ...(d.seatMaximum !== undefined ? { seatMaximum: d.seatMaximum } : {}),
        ...(d.userLimitLabel !== undefined
          ? { userLimitLabel: d.userLimitLabel }
          : {}),
        ...(d.mailboxSummary !== undefined
          ? { mailboxSummary: d.mailboxSummary }
          : {}),
        ...(d.storageSummary !== undefined
          ? { storageSummary: d.storageSummary }
          : {}),
        ...(d.securitySummary !== undefined
          ? { securitySummary: d.securitySummary }
          : {}),
        ...(d.deviceCompatibility !== undefined
          ? { deviceCompatibility: d.deviceCompatibility }
          : {}),
        ...(d.includedApps !== undefined ? { includedApps: d.includedApps } : {}),
        ...(d.keyFeatures !== undefined ? { keyFeatures: d.keyFeatures } : {}),
        ...(d.securityFeatures !== undefined
          ? { securityFeatures: d.securityFeatures }
          : {}),
        ...(d.comparisonSpecs !== undefined
          ? { comparisonSpecs: d.comparisonSpecs }
          : {}),
        ...(d.productFaqs !== undefined ? { productFaqs: d.productFaqs } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl || null } : {}),
        ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        monthlyPriceKobo: nextMonthly,
        annualPriceKobo: nextAnnual,
        pricingStatus: hasPrice
          ? PricingStatus.CONFIGURED
          : PricingStatus.UNCONFIGURED,
      },
      include: { category: true },
    });

    await recordAuditLog({
      actorUserId: auth.user.id,
      action: "PRODUCT_UPDATED",
      entityType: "Product",
      entityId: updated.id,
      details: {
        name: updated.name,
        pricingStatus: updated.pricingStatus,
        isActive: updated.isActive,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (err: unknown) {
    const code = getPrismaErrorCode(err);
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Slug or SKU is already used by another product." },
        { status: 409 }
      );
    }
    throw err;
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "PRODUCT_DELETED",
    entityType: "Product",
    entityId: id,
    details: { name: existing.name },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
