import { NextResponse } from "next/server";
import { OrderStatus, PaymentProvider, PaymentStatus } from "@prisma/client";
import { isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { adminOrderUpdateSchema } from "@/lib/validators";
import { serializeOrder } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";
import { sendOrderFulfilmentEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";
import { ORDER_STATUS_META } from "@/lib/status-labels";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      transactions: { orderBy: { createdAt: "desc" } },
      events: {
        orderBy: { createdAt: "asc" },
        include: { actor: { select: { fullName: true } } },
      },
      subscriptions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order: serializeOrder(order, true) });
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
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminOrderUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Prevent forging gateway verification — manual payment recording is ONLY allowed for MANUAL_INVOICE orders with a bank/invoice reference!
  if (d.confirmManualPayment) {
    if (existing.paymentProvider !== PaymentProvider.MANUAL_INVOICE) {
      return NextResponse.json(
        {
          error:
            "Online gateway orders must be verified through Paystack or Flutterwave API/webhooks, not marked manually.",
        },
        { status: 400 }
      );
    }
    if (!d.manualPaymentReference || d.manualPaymentReference.trim().length < 3) {
      return NextResponse.json(
        { error: "Provide an offline bank/invoice settlement reference." },
        { status: 400 }
      );
    }
  }

  const nextStatus = d.status ?? existing.status;
  const eventsToCreate: { eventType: string; message: string }[] = [];

  if (d.status && d.status !== existing.status) {
    eventsToCreate.push({
      eventType: "STATUS_CHANGED",
      message: `Order status changed from ${existing.status} to ${d.status}.`,
    });
  }

  if (
    d.activationInstructions !== undefined &&
    d.activationInstructions !== existing.activationInstructions
  ) {
    eventsToCreate.push({
      eventType: "ACTIVATION_UPDATED",
      message: "Activation & onboarding instructions were updated by licensing staff.",
    });
  }

  if (d.confirmManualPayment && existing.paymentStatus !== PaymentStatus.PAID) {
    eventsToCreate.push({
      eventType: "MANUAL_PAYMENT_RECORDED",
      message: `Offline invoice settlement recorded (Ref: ${d.manualPaymentReference}).`,
    });
  }

  const updated = await prisma.$transaction(async (db) => {
    const order = await db.order.update({
      where: { id },
      data: {
        status:
          d.confirmManualPayment && existing.status === OrderStatus.QUOTE_REQUESTED && !d.status
            ? OrderStatus.PAID_AWAITING_FULFILMENT
            : nextStatus,
        ...(d.activationInstructions !== undefined
          ? { activationInstructions: d.activationInstructions || null }
          : {}),
        ...(d.adminNotes !== undefined ? { adminNotes: d.adminNotes || null } : {}),
        ...(nextStatus === OrderStatus.COMPLETED && !existing.fulfilledAt
          ? { fulfilledAt: new Date() }
          : {}),
        ...(nextStatus === OrderStatus.REFUNDED
          ? { paymentStatus: PaymentStatus.REFUNDED }
          : {}),
        ...(d.confirmManualPayment && existing.paymentStatus !== PaymentStatus.PAID
          ? { paymentStatus: PaymentStatus.PAID, paidAt: new Date() }
          : {}),
      },
      include: {
        items: true,
        transactions: { orderBy: { createdAt: "desc" } },
        events: {
          orderBy: { createdAt: "asc" },
          include: { actor: { select: { fullName: true } } },
        },
        subscriptions: { orderBy: { createdAt: "desc" } },
      },
    });

    if (d.confirmManualPayment && existing.paymentStatus !== PaymentStatus.PAID) {
      await db.paymentTransaction.create({
        data: {
          orderId: id,
          provider: PaymentProvider.MANUAL_INVOICE,
          reference: `INV-${d.manualPaymentReference!.trim()}-${Date.now().toString(36).toUpperCase()}`,
          amountKobo: existing.totalKobo,
          currency: existing.currency,
          status: PaymentStatus.PAID,
          verifiedAt: new Date(),
        },
      });
    }

    for (const ev of eventsToCreate) {
      await db.orderEvent.create({
        data: {
          orderId: id,
          actorUserId: auth.user.id,
          eventType: ev.eventType,
          message: ev.message,
        },
      });
    }

    return db.order.findUniqueOrThrow({
      where: { id: order.id },
      include: {
        items: true,
        transactions: { orderBy: { createdAt: "desc" } },
        events: {
          orderBy: { createdAt: "asc" },
          include: { actor: { select: { fullName: true } } },
        },
        subscriptions: { orderBy: { createdAt: "desc" } },
      },
    });
  });

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "ORDER_UPDATED",
    entityType: "Order",
    entityId: id,
    details: {
      orderNumber: existing.orderNumber,
      status: updated.status,
      paymentStatus: updated.paymentStatus,
    },
    ipAddress: getClientIp(req),
  });

  if (d.notifyCustomer) {
    const bundle = await getSiteBundle();
    const statusLabel = ORDER_STATUS_META[updated.status]?.label || updated.status;
    await sendOrderFulfilmentEmail({
      to: updated.customerEmail,
      customerName: updated.customerName,
      orderNumber: updated.orderNumber,
      statusLabel,
      activationInstructions: updated.activationInstructions,
      brandName: bundle.brand.companyName,
    }).catch(() => {});
  }

  return NextResponse.json({ order: serializeOrder(updated, true) });
}
