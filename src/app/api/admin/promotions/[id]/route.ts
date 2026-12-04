import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin } from "@/lib/auth";
import { promotionUpsertSchema } from "@/lib/validators";
import { ngnToKobo } from "@/lib/money";
import { serializePromotion } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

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
    return NextResponse.json({ error: "Promotion not found." }, { status: 404 });
  }
  const existing = await prisma.promotion.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Promotion not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = promotionUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid promotion update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const effectiveType = d.discountType ?? existing.discountType;
  let nextValue: bigint | undefined;

  if (d.discountValueInput !== undefined) {
    if (effectiveType === "PERCENTAGE") {
      const pct = Math.round(Number(d.discountValueInput));
      if (!Number.isFinite(pct) || pct < 1 || pct > 100) {
        return NextResponse.json(
          { error: "Percentage must be between 1 and 100." },
          { status: 400 }
        );
      }
      nextValue = BigInt(pct);
    } else {
      const val = ngnToKobo(d.discountValueInput);
      if (!val || val <= 0n) {
        return NextResponse.json(
          { error: "Fixed discount must be positive." },
          { status: 400 }
        );
      }
      nextValue = val;
    }
  }

  const updated = await prisma.promotion.update({
    where: { id },
    data: {
      ...(d.code !== undefined ? { code: d.code } : {}),
      ...(d.name !== undefined ? { name: d.name } : {}),
      ...(d.description !== undefined ? { description: d.description || null } : {}),
      ...(d.discountType !== undefined ? { discountType: d.discountType } : {}),
      ...(nextValue !== undefined ? { discountValue: nextValue } : {}),
      ...(d.minOrderNgn !== undefined
        ? { minOrderKobo: ngnToKobo(d.minOrderNgn) }
        : {}),
      ...(d.maxDiscountNgn !== undefined
        ? { maxDiscountKobo: ngnToKobo(d.maxDiscountNgn) }
        : {}),
      ...(d.maxRedemptions !== undefined ? { maxRedemptions: d.maxRedemptions } : {}),
      ...(d.showInBanner !== undefined ? { showInBanner: d.showInBanner } : {}),
      ...(d.bannerText !== undefined ? { bannerText: d.bannerText || null } : {}),
      ...(d.bannerLink !== undefined ? { bannerLink: d.bannerLink || null } : {}),
      ...(d.startsAt !== undefined
        ? { startsAt: d.startsAt ? new Date(d.startsAt) : null }
        : {}),
      ...(d.endsAt !== undefined
        ? { endsAt: d.endsAt ? new Date(d.endsAt) : null }
        : {}),
      ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
    },
  });

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "PROMOTION_UPDATED",
    entityType: "Promotion",
    entityId: id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ promotion: serializePromotion(updated) });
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
    return NextResponse.json({ error: "Promotion not found." }, { status: 404 });
  }
  await prisma.promotion.delete({ where: { id } }).catch(() => null);
  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "PROMOTION_DELETED",
    entityType: "Promotion",
    entityId: id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
