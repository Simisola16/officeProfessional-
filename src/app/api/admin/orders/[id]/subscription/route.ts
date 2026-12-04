import { NextResponse } from "next/server";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin } from "@/lib/auth";
import { subscriptionUpsertSchema } from "@/lib/validators";
import { serializeSubscription } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id: orderId } = await context.params;
  if (!isValidObjectId(orderId)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = subscriptionUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid subscription details." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.id && !isValidObjectId(d.id)) {
    return NextResponse.json({ error: "Subscription not found." }, { status: 404 });
  }
  if (d.productId && !isValidObjectId(d.productId)) {
    return NextResponse.json({ error: "Invalid product reference." }, { status: 400 });
  }
  let sub;
  try {
    sub = d.id
      ? await prisma.customerSubscription.update({
          where: { id: d.id },
          data: {
            planName: d.planName,
            seatCount: d.seatCount,
            billingCycle: d.billingCycle,
            tenantDomain: d.tenantDomain || null,
            status: d.status,
            startsAt: d.startsAt ? new Date(d.startsAt) : null,
            renewsAt: d.renewsAt ? new Date(d.renewsAt) : null,
            activationNotes: d.activationNotes || null,
          },
        })
      : await prisma.customerSubscription.create({
          data: {
            userId: order.userId,
            orderId: order.id,
            customerEmail: order.customerEmail,
            productId: d.productId || null,
            planName: d.planName,
            seatCount: d.seatCount,
            billingCycle: d.billingCycle,
            tenantDomain: d.tenantDomain || order.tenantDomain || null,
            status: d.status,
            startsAt: d.startsAt ? new Date(d.startsAt) : null,
            renewsAt: d.renewsAt ? new Date(d.renewsAt) : null,
            activationNotes: d.activationNotes || null,
          },
        });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2025") {
      return NextResponse.json(
        { error: "Subscription record not found." },
        { status: 404 }
      );
    }
    throw err;
  }

  await prisma.orderEvent.create({
    data: {
      orderId: order.id,
      actorUserId: auth.user.id,
      eventType: d.id ? "SUBSCRIPTION_UPDATED" : "SUBSCRIPTION_RECORDED",
      message: `Subscription record saved: ${sub.planName} (${sub.seatCount} seat${
        sub.seatCount === 1 ? "" : "s"
      }, ${sub.status}).`,
    },
  });

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: d.id ? "SUBSCRIPTION_UPDATED" : "SUBSCRIPTION_CREATED",
    entityType: "CustomerSubscription",
    entityId: sub.id,
    details: { orderId, planName: sub.planName, seatCount: sub.seatCount },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json(
    { subscription: serializeSubscription(sub) },
    { status: d.id ? 200 : 201 }
  );
}
