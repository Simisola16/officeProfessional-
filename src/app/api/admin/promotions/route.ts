import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { promotionUpsertSchema } from "@/lib/validators";
import { ngnToKobo } from "@/lib/money";
import { serializePromotion } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const promotions = await prisma.promotion.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    promotions: promotions.map(serializePromotion),
  });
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

  const parsed = promotionUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid promotion data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  let discountValue: bigint;
  if (d.discountType === "PERCENTAGE") {
    const pct = Math.round(Number(d.discountValueInput));
    if (!Number.isFinite(pct) || pct < 1 || pct > 100) {
      return NextResponse.json(
        { error: "Percentage discount must be between 1 and 100." },
        { status: 400 }
      );
    }
    discountValue = BigInt(pct);
  } else {
    const val = ngnToKobo(d.discountValueInput);
    if (!val || val <= 0n) {
      return NextResponse.json(
        { error: "Fixed discount amount must be greater than zero." },
        { status: 400 }
      );
    }
    discountValue = val;
  }

  try {
    const promo = await prisma.promotion.create({
      data: {
        code: d.code,
        name: d.name,
        description: d.description || null,
        discountType: d.discountType,
        discountValue,
        minOrderKobo: ngnToKobo(d.minOrderNgn),
        maxDiscountKobo: ngnToKobo(d.maxDiscountNgn),
        maxRedemptions: d.maxRedemptions ?? null,
        showInBanner: d.showInBanner,
        bannerText: d.bannerText || null,
        bannerLink: d.bannerLink || null,
        startsAt: d.startsAt ? new Date(d.startsAt) : null,
        endsAt: d.endsAt ? new Date(d.endsAt) : null,
        isActive: d.isActive,
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.id,
      action: "PROMOTION_CREATED",
      entityType: "Promotion",
      entityId: promo.id,
      details: { code: promo.code },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      { promotion: serializePromotion(promo) },
      { status: 201 }
    );
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json(
        { error: "A promotion with this code already exists." },
        { status: 409 }
      );
    }
    throw err;
  }
}
