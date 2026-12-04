import { NextResponse } from "next/server";
import { OrderStatus, PaymentProvider, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  buildCartDTO,
  clearCartByUserOrSession,
  validatePromotionCode,
} from "@/lib/cart";
import { checkoutSchema } from "@/lib/validators";
import {
  generateOpaqueToken,
  getClientIp,
  hashToken,
  verifySameOrigin,
} from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { generateOrderNumber, generateReference } from "@/lib/utils";
import { getAppUrl, getConfiguredPaymentProviders } from "@/lib/env";
import { initializeOrderPayment } from "@/lib/payments/service";
import { sendOrderConfirmedEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";
import { serializeOrder } from "@/lib/serializers";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `checkout:${ip}`,
    limit: 15,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete all required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const user = await getCurrentUser();

  // Strictly compute prices, items, and promo discounts from MongoDB — NEVER trust client totals
  const cartState = await buildCartDTO(user?.id ?? null);
  if (cartState.dto.items.length === 0) {
    return NextResponse.json(
      { error: "Your cart is empty or contains plans without published pricing." },
      { status: 400 }
    );
  }

  if (cartState.totalKobo <= 0n && data.mode === "pay") {
    return NextResponse.json(
      { error: "Order total must be greater than zero for online payment." },
      { status: 400 }
    );
  }

  const providers = getConfiguredPaymentProviders();
  if (data.mode === "pay") {
    if (data.paymentProvider === "PAYSTACK" && !providers.paystack) {
      return NextResponse.json(
        {
          error:
            "Paystack checkout is temporarily redirecting through our invoice desk. Select Official Invoice below to submit your order and receive payment instructions.",
          code: "GATEWAY_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }
    if (data.paymentProvider === "FLUTTERWAVE" && !providers.flutterwave) {
      return NextResponse.json(
        {
          error:
            "Flutterwave checkout is temporarily redirecting through our invoice desk. Select Official Invoice below to submit your order and receive payment instructions.",
          code: "GATEWAY_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }
    if (data.paymentProvider === "MANUAL_INVOICE") {
      return NextResponse.json(
        { error: "Select Paystack or Flutterwave for online payment, or switch to invoice request." },
        { status: 400 }
      );
    }
  }

  // Re-verify promotion eligibility inside exact server check
  let validPromotionId: string | null = null;
  let validPromoCode: string | null = null;
  let discountKobo = 0n;
  if (cartState.dto.promoCode) {
    const check = await validatePromotionCode(
      cartState.dto.promoCode,
      cartState.subtotalKobo,
      cartState.dto.currency
    );
    if (check.valid && check.promotion) {
      validPromotionId = check.promotion.id;
      validPromoCode = check.promotion.code;
      discountKobo = check.discountKobo;
    }
  }

  const subtotalKobo = cartState.subtotalKobo;
  const totalKobo = subtotalKobo > discountKobo ? subtotalKobo - discountKobo : 0n;
  const orderNumber = generateOrderNumber();
  const guestAccessToken = generateOpaqueToken(24);
  const accessTokenHash = hashToken(guestAccessToken);

  const isInvoice = data.mode === "invoice_request";
  const effectiveProvider: PaymentProvider = isInvoice
    ? PaymentProvider.MANUAL_INVOICE
    : (data.paymentProvider as PaymentProvider);

  const createdOrder = await prisma.$transaction(async (db) => {
    const order = await db.order.create({
      data: {
        orderNumber,
        accessTokenHash,
        userId: user?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        companyName: data.companyName || null,
        tenantDomain: data.tenantDomain || null,
        billingAddress: data.billingAddress || null,
        billingCity: data.billingCity || null,
        billingState: data.billingState || null,
        billingCountry: data.billingCountry || "United States",
        customerNotes: data.customerNotes || null,
        currency: cartState.dto.currency,
        subtotalKobo,
        discountKobo,
        totalKobo,
        promoCode: validPromoCode,
        promotionId: validPromotionId,
        paymentProvider: effectiveProvider,
        paymentStatus: PaymentStatus.UNPAID,
        status: isInvoice
          ? OrderStatus.QUOTE_REQUESTED
          : OrderStatus.PENDING_PAYMENT,
        items: {
          create: cartState.dto.items.map((item) => ({
            productId: item.productId,
            productNameSnapshot: item.name,
            productSlugSnapshot: item.slug,
            billingCycle: item.billingCycle,
            unitPriceKobo: BigInt(item.unitPriceKobo),
            quantity: item.quantity,
            lineTotalKobo: BigInt(item.lineTotalKobo),
            subscriptionTermsSnapshot: item.subscriptionTerms,
          })),
        },
        events: {
          create: {
            actorUserId: user?.id ?? null,
            eventType: isInvoice ? "INVOICE_ORDER_SUBMITTED" : "ORDER_CREATED",
            message: isInvoice
              ? "Order submitted as manual invoice request. Awaiting payment instructions and offline verification."
              : `Order created for ${data.paymentProvider} checkout. Awaiting server-side payment verification.`,
          },
        },
      },
      include: { items: true },
    });

    if (isInvoice && validPromotionId) {
      await db.promotion.updateMany({
        where: { id: validPromotionId },
        data: { redemptionCount: { increment: 1 } },
      });
    }

    return order;
  });

  if (isInvoice) {
    await clearCartByUserOrSession(user?.id ?? null);
    const bundle = await getSiteBundle();
    const trackUrl = `${getAppUrl()}/orders/${encodeURIComponent(
      createdOrder.orderNumber
    )}?token=${encodeURIComponent(guestAccessToken)}`;

    await sendOrderConfirmedEmail({
      to: createdOrder.customerEmail,
      customerName: createdOrder.customerName,
      orderNumber: createdOrder.orderNumber,
      totalKobo: createdOrder.totalKobo,
      currency: createdOrder.currency,
      isInvoiceRequest: true,
      trackUrl,
      brandName: bundle.brand.companyName,
    }).catch(() => {});

    return NextResponse.json(
      {
        mode: "invoice_request",
        order: serializeOrder(createdOrder),
        accessToken: guestAccessToken,
        redirectUrl: `/orders/${encodeURIComponent(
          createdOrder.orderNumber
        )}?token=${encodeURIComponent(guestAccessToken)}`,
      },
      { status: 201 }
    );
  }

  // Online gateway initialization (strictly server-side)
  try {
    const payRef = generateReference(
      data.paymentProvider === "PAYSTACK" ? "PSK" : "FLW"
    );
    const init = await initializeOrderPayment({
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      provider: data.paymentProvider as "PAYSTACK" | "FLUTTERWAVE",
      reference: payRef,
      email: createdOrder.customerEmail,
      customerName: createdOrder.customerName,
      customerPhone: createdOrder.customerPhone,
      amountKobo: createdOrder.totalKobo,
      currency: createdOrder.currency,
      guestToken: guestAccessToken,
    });

    return NextResponse.json(
      {
        mode: "pay",
        provider: data.paymentProvider,
        reference: init.reference,
        authorizationUrl: init.authorizationUrl,
        orderNumber: createdOrder.orderNumber,
        accessToken: guestAccessToken,
      },
      { status: 201 }
    );
  } catch (err) {
    await prisma.orderEvent.create({
      data: {
        orderId: createdOrder.id,
        eventType: "PAYMENT_INIT_FAILED",
        message:
          err instanceof Error
            ? err.message
            : "Payment gateway initialization failed.",
      },
    });
    return NextResponse.json(
      {
        error:
          "Unable to initialize payment with the selected gateway. Please try again or choose manual invoice request.",
        orderNumber: createdOrder.orderNumber,
      },
      { status: 502 }
    );
  }
}
