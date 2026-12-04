import { cookies } from "next/headers";
import type { BillingCycle, Promotion } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateOpaqueToken } from "@/lib/security";
import {
  calculateLineTotalKobo,
  computeDiscountKobo,
  formatKobo,
  koboToNumber,
} from "@/lib/money";

export const CART_COOKIE_NAME = "mc_cart";
const CART_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface CartItemDTO {
  id: string;
  productId: string;
  slug: string;
  name: string;
  badgeText: string | null;
  billingCycle: BillingCycle;
  quantity: number;
  seatMinimum: number;
  seatMaximum: number | null;
  unitPriceKobo: number;
  lineTotalKobo: number;
  currency: string;
  hasMonthlyPrice: boolean;
  hasAnnualPrice: boolean;
  subscriptionTerms: string | null;
}

export interface CartDTO {
  id: string | null;
  items: CartItemDTO[];
  itemCount: number;
  totalSeats: number;
  currency: string;
  subtotalKobo: number;
  discountKobo: number;
  totalKobo: number;
  promoCode: string | null;
  promoLabel: string | null;
  promoError: string | null;
  unavailableRemoved: string[];
}

function getCookieSecureFlag(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (
    appUrl.startsWith("http://localhost") ||
    appUrl.startsWith("http://127.0.0.1")
  ) {
    return false;
  }
  return true;
}

export function userCartKey(userId: string): string {
  return `user:${userId}`;
}

export function guestCartKey(sessionKey: string): string {
  return `guest:${sessionKey}`;
}

export async function getOrCreateCartSessionKey(): Promise<string> {
  const cookieStore = await cookies();
  let key = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!key || key.length < 16) {
    key = generateOpaqueToken(24);
    cookieStore.set(CART_COOKIE_NAME, key, {
      httpOnly: true,
      sameSite: "lax",
      secure: getCookieSecureFlag(),
      path: "/",
      maxAge: CART_TTL_SECONDS,
    });
  }
  return key;
}

export async function getActiveCart(
  userId: string | null,
  createIfMissing = false
) {
  if (userId) {
    const ownerKey = userCartKey(userId);
    const existing = await prisma.cart.findUnique({ where: { ownerKey } });
    if (existing || !createIfMissing) return existing;
    return prisma.cart.create({ data: { ownerKey, userId } });
  }

  const cookieStore = await cookies();
  const sessionKey = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!sessionKey) {
    if (!createIfMissing) return null;
    const newKey = await getOrCreateCartSessionKey();
    return prisma.cart.create({ data: { ownerKey: guestCartKey(newKey) } });
  }

  const ownerKey = guestCartKey(sessionKey);
  const existing = await prisma.cart.findUnique({ where: { ownerKey } });
  if (existing || !createIfMissing) return existing;
  return prisma.cart.create({ data: { ownerKey } });
}

export async function mergeGuestCartIntoUser(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const sessionKey = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!sessionKey) return;

  const guestCart = await prisma.cart.findUnique({
    where: { ownerKey: guestCartKey(sessionKey) },
    include: { items: true },
  });
  if (!guestCart) return;

  if (guestCart.items.length === 0 && !guestCart.promoCode) {
    await prisma.cart.delete({ where: { id: guestCart.id } }).catch(() => {});
    return;
  }

  const uKey = userCartKey(userId);
  const userCart =
    (await prisma.cart.findUnique({ where: { ownerKey: uKey } })) ??
    (await prisma.cart.create({ data: { ownerKey: uKey, userId } }));

  for (const item of guestCart.items) {
    const existing = await prisma.cartItem.findUnique({
      where: {
        cartId_productId_billingCycle: {
          cartId: userCart.id,
          productId: item.productId,
          billingCycle: item.billingCycle,
        },
      },
      include: { product: { select: { seatMaximum: true } } },
    });

    if (existing) {
      const max = existing.product.seatMaximum ?? 1000;
      const mergedQty = Math.min(max, existing.quantity + item.quantity);
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: mergedQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          productId: item.productId,
          billingCycle: item.billingCycle,
          quantity: item.quantity,
        },
      });
    }
  }

  if (guestCart.promoCode && !userCart.promoCode) {
    await prisma.cart.update({
      where: { id: userCart.id },
      data: { promoCode: guestCart.promoCode },
    });
  }

  await prisma.cart.delete({ where: { id: guestCart.id } }).catch(() => {});
  cookieStore.set(CART_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: getCookieSecureFlag(),
    path: "/",
    maxAge: 0,
  });
}

export async function validatePromotionCode(
  code: string,
  subtotalKobo: bigint,
  currency = "USD"
): Promise<{
  valid: boolean;
  promotion: Promotion | null;
  discountKobo: bigint;
  error: string | null;
}> {
  const normalized = code.trim().toUpperCase();
  const promo = await prisma.promotion.findUnique({
    where: { code: normalized },
  });

  if (!promo || !promo.isActive) {
    return {
      valid: false,
      promotion: null,
      discountKobo: 0n,
      error: "Promotional code is invalid or inactive.",
    };
  }

  const now = new Date();
  if (promo.startsAt && promo.startsAt > now) {
    return {
      valid: false,
      promotion: null,
      discountKobo: 0n,
      error: "This promotional code is not active yet.",
    };
  }
  if (promo.endsAt && promo.endsAt < now) {
    return {
      valid: false,
      promotion: null,
      discountKobo: 0n,
      error: "This promotional code has expired.",
    };
  }
  if (
    promo.maxRedemptions !== null &&
    promo.redemptionCount >= promo.maxRedemptions
  ) {
    return {
      valid: false,
      promotion: null,
      discountKobo: 0n,
      error: "This promotional code has reached its usage limit.",
    };
  }
  if (promo.minOrderKobo !== null && subtotalKobo < promo.minOrderKobo) {
    return {
      valid: false,
      promotion: null,
      discountKobo: 0n,
      error: `Minimum order total of ${formatKobo(
        promo.minOrderKobo,
        currency
      )} is required for this code.`,
    };
  }

  const discountKobo = computeDiscountKobo(subtotalKobo, promo);
  return {
    valid: true,
    promotion: promo,
    discountKobo,
    error: null,
  };
}

export async function buildCartDTO(userId: string | null): Promise<{
  dto: CartDTO;
  subtotalKobo: bigint;
  discountKobo: bigint;
  totalKobo: bigint;
  promotion: Promotion | null;
}> {
  const cart = await getActiveCart(userId, false);
  if (!cart) {
    return {
      dto: {
        id: null,
        items: [],
        itemCount: 0,
        totalSeats: 0,
        currency: "USD",
        subtotalKobo: 0,
        discountKobo: 0,
        totalKobo: 0,
        promoCode: null,
        promoLabel: null,
        promoError: null,
        unavailableRemoved: [],
      },
      subtotalKobo: 0n,
      discountKobo: 0n,
      totalKobo: 0n,
      promotion: null,
    };
  }

  const rows = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });

  const items: CartItemDTO[] = [];
  const unavailableRemoved: string[] = [];
  let subtotalKobo = 0n;
  let totalSeats = 0;
  let currency = "USD";

  for (const row of rows) {
    const p = row.product;
    const unitKobo =
      row.billingCycle === "ANNUAL" ? p.annualPriceKobo : p.monthlyPriceKobo;

    if (
      !p.isActive ||
      p.pricingStatus !== "CONFIGURED" ||
      unitKobo === null ||
      unitKobo <= 0n
    ) {
      unavailableRemoved.push(p.name);
      await prisma.cartItem.delete({ where: { id: row.id } }).catch(() => {});
      continue;
    }

    currency = p.currency || "USD";
    const lineKobo = calculateLineTotalKobo(unitKobo, row.quantity);
    subtotalKobo += lineKobo;
    totalSeats += row.quantity;

    items.push({
      id: row.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      badgeText: p.badgeText,
      billingCycle: row.billingCycle,
      quantity: row.quantity,
      seatMinimum: p.seatMinimum,
      seatMaximum: p.seatMaximum,
      unitPriceKobo: koboToNumber(unitKobo) ?? 0,
      lineTotalKobo: koboToNumber(lineKobo) ?? 0,
      currency,
      hasMonthlyPrice: p.monthlyPriceKobo !== null && p.monthlyPriceKobo > 0n,
      hasAnnualPrice: p.annualPriceKobo !== null && p.annualPriceKobo > 0n,
      subscriptionTerms: p.subscriptionTerms,
    });
  }

  let promotion: Promotion | null = null;
  let discountKobo = 0n;
  let promoError: string | null = null;
  let promoLabel: string | null = null;
  const promoCode = items.length > 0 ? cart.promoCode : null;

  if (promoCode) {
    const check = await validatePromotionCode(promoCode, subtotalKobo, currency);
    if (check.valid && check.promotion) {
      promotion = check.promotion;
      discountKobo = check.discountKobo;
      promoLabel =
        check.promotion.discountType === "PERCENTAGE"
          ? `${check.promotion.discountValue}% off`
          : `${formatKobo(check.promotion.discountValue, currency)} off`;
    } else {
      promoError = check.error;
    }
  }

  const totalKobo = subtotalKobo > discountKobo ? subtotalKobo - discountKobo : 0n;

  return {
    dto: {
      id: cart.id,
      items,
      itemCount: items.length,
      totalSeats,
      currency,
      subtotalKobo: koboToNumber(subtotalKobo) ?? 0,
      discountKobo: koboToNumber(discountKobo) ?? 0,
      totalKobo: koboToNumber(totalKobo) ?? 0,
      promoCode: promotion ? promotion.code : promoCode,
      promoLabel,
      promoError,
      unavailableRemoved,
    },
    subtotalKobo,
    discountKobo,
    totalKobo,
    promotion,
  };
}

export async function clearCartByUserOrSession(
  userId: string | null
): Promise<void> {
  const cart = await getActiveCart(userId, false);
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  await prisma.cart.update({
    where: { id: cart.id },
    data: { promoCode: null },
  });
}
