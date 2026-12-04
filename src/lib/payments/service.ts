import { OrderStatus, PaymentProvider, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { sendOrderConfirmedEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";
import {
  initializePaystackTransaction,
  verifyPaystackTransaction,
} from "@/lib/payments/paystack";
import {
  initializeFlutterwaveTransaction,
  verifyFlutterwaveTransaction,
} from "@/lib/payments/flutterwave";
import type { GatewayVerifyResult } from "@/lib/payments/types";

export async function initializeOrderPayment(params: {
  orderId: string;
  orderNumber: string;
  provider: "PAYSTACK" | "FLUTTERWAVE";
  reference: string;
  email: string;
  customerName: string;
  customerPhone: string;
  amountKobo: bigint;
  currency: string;
  guestToken: string;
}) {
  const callbackUrl = `${getAppUrl()}/checkout/callback?provider=${encodeURIComponent(
    params.provider
  )}&order=${encodeURIComponent(params.orderNumber)}&token=${encodeURIComponent(
    params.guestToken
  )}`;

  const payload = {
    email: params.email,
    customerName: params.customerName,
    customerPhone: params.customerPhone,
    amountKobo: params.amountKobo,
    currency: params.currency,
    reference: params.reference,
    callbackUrl,
    metadata: {
      orderId: params.orderId,
      orderNumber: params.orderNumber,
    },
  };

  const result =
    params.provider === "PAYSTACK"
      ? await initializePaystackTransaction(payload)
      : await initializeFlutterwaveTransaction(payload);

  await prisma.paymentTransaction.create({
    data: {
      orderId: params.orderId,
      provider: params.provider as PaymentProvider,
      reference: result.reference,
      amountKobo: params.amountKobo,
      currency: params.currency,
      status: PaymentStatus.INITIATED,
      authorizationUrl: result.authorizationUrl,
      gatewayResponse: result.raw as object,
    },
  });

  await prisma.order.update({
    where: { id: params.orderId },
    data: { paymentStatus: PaymentStatus.INITIATED },
  });

  return result;
}

/**
 * Verifies a payment strictly server-side with the payment gateway API,
 * checks exact amount & currency against the stored Order, and updates
 * the order status atomically and idempotently (safe under concurrent callback + webhook).
 */
export async function verifyAndFinalizeOrderPayment(params: {
  provider: "PAYSTACK" | "FLUTTERWAVE";
  reference: string;
  transactionId?: string;
  fromWebhook?: boolean;
}): Promise<{
  ok: boolean;
  alreadyPaid?: boolean;
  orderNumber?: string;
  orderId?: string;
  paymentStatus: string;
  message: string;
}> {
  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { reference: params.reference },
    include: { order: true },
  });

  if (!txRecord) {
    return {
      ok: false,
      paymentStatus: "NOT_FOUND",
      message: "Payment reference not found.",
    };
  }

  if (txRecord.provider !== params.provider) {
    return {
      ok: false,
      paymentStatus: "MISMATCH",
      message: "Payment provider does not match transaction record.",
    };
  }

  const order = txRecord.order;

  if (order.paymentStatus === PaymentStatus.PAID) {
    if (params.fromWebhook && !txRecord.webhookReceivedAt) {
      await prisma.paymentTransaction.update({
        where: { id: txRecord.id },
        data: { webhookReceivedAt: new Date() },
      });
    }
    return {
      ok: true,
      alreadyPaid: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      paymentStatus: PaymentStatus.PAID,
      message: "Payment has already been verified.",
    };
  }

  let verifyResult: GatewayVerifyResult;
  if (params.provider === "PAYSTACK") {
    verifyResult = await verifyPaystackTransaction(
      params.reference,
      order.totalKobo,
      order.currency
    );
  } else {
    verifyResult = await verifyFlutterwaveTransaction({
      reference: params.reference,
      transactionId: params.transactionId,
      expectedAmountKobo: order.totalKobo,
      expectedCurrency: order.currency,
    });
  }

  if (!verifyResult.verified) {
    const failedStatus =
      verifyResult.providerStatus === "pending" ||
      verifyResult.providerStatus === "ongoing"
        ? PaymentStatus.INITIATED
        : PaymentStatus.FAILED;

    await prisma.$transaction(async (db) => {
      await db.paymentTransaction.update({
        where: { id: txRecord.id },
        data: {
          status: failedStatus,
          providerTransactionId: verifyResult.providerTransactionId,
          gatewayResponse: verifyResult.raw as object,
          ...(params.fromWebhook ? { webhookReceivedAt: new Date() } : {}),
        },
      });
      await db.order.updateMany({
        where: { id: order.id, paymentStatus: { not: PaymentStatus.PAID } },
        data: { paymentStatus: failedStatus },
      });
      await db.orderEvent.create({
        data: {
          orderId: order.id,
          eventType: "PAYMENT_VERIFICATION_FAILED",
          message:
            verifyResult.failureReason ||
            `Payment verification unsuccessful (${verifyResult.providerStatus}).`,
          metadata: {
            provider: params.provider,
            reference: params.reference,
            fromWebhook: Boolean(params.fromWebhook),
          },
        },
      });
    });

    return {
      ok: false,
      orderNumber: order.orderNumber,
      orderId: order.id,
      paymentStatus: failedStatus,
      message:
        verifyResult.failureReason ||
        "Payment could not be verified with the payment gateway.",
    };
  }

  // Atomic idempotent transition to PAID_AWAITING_FULFILMENT (never auto-delivers licenses!)
  const transition = await prisma.$transaction(async (db) => {
    const now = new Date();
    const updated = await db.order.updateMany({
      where: {
        id: order.id,
        paymentStatus: { not: PaymentStatus.PAID },
      },
      data: {
        paymentStatus: PaymentStatus.PAID,
        status: OrderStatus.PAID_AWAITING_FULFILMENT,
        paidAt: now,
      },
    });

    await db.paymentTransaction.update({
      where: { id: txRecord.id },
      data: {
        status: PaymentStatus.PAID,
        providerTransactionId: verifyResult.providerTransactionId,
        gatewayResponse: verifyResult.raw as object,
        verifiedAt: now,
        ...(params.fromWebhook ? { webhookReceivedAt: now } : {}),
      },
    });

    if (updated.count === 1) {
      if (order.promotionId) {
        await db.promotion.updateMany({
          where: { id: order.promotionId },
          data: { redemptionCount: { increment: 1 } },
        });
      }

      if (order.userId) {
        const userCart = await db.cart.findUnique({
          where: { ownerKey: `user:${order.userId}` },
          select: { id: true },
        });
        if (userCart) {
          await db.cartItem.deleteMany({ where: { cartId: userCart.id } });
          await db.cart.update({
            where: { id: userCart.id },
            data: { promoCode: null },
          });
        }
      }

      await db.orderEvent.create({
        data: {
          orderId: order.id,
          eventType: "PAYMENT_VERIFIED",
          message: `Payment verified via ${params.provider} API (Ref: ${params.reference}). Queued for manual licensing fulfilment.`,
          metadata: {
            provider: params.provider,
            reference: params.reference,
            providerTransactionId: verifyResult.providerTransactionId,
            fromWebhook: Boolean(params.fromWebhook),
          },
        },
      });
    }

    return { transitioned: updated.count === 1 };
  });

  if (transition.transitioned) {
    const bundle = await getSiteBundle();
    await sendOrderConfirmedEmail({
      to: order.customerEmail,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      totalKobo: order.totalKobo,
      currency: order.currency,
      trackUrl: `${getAppUrl()}/orders/track`,
      brandName: bundle.brand.companyName,
    }).catch(() => {});
  }

  return {
    ok: true,
    alreadyPaid: !transition.transitioned,
    orderNumber: order.orderNumber,
    orderId: order.id,
    paymentStatus: PaymentStatus.PAID,
    message: "Payment verified successfully. Your order is queued for manual fulfilment.",
  };
}
