import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  buildCartDTO,
  getActiveCart,
  validatePromotionCode,
} from "@/lib/cart";
import { promoApplySchema } from "@/lib/validators";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = promoApplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid code." },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const cart = await getActiveCart(user?.id ?? null, false);
  if (!cart) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const current = await buildCartDTO(user?.id ?? null);
  if (current.dto.items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const check = await validatePromotionCode(
    parsed.data.code,
    current.subtotalKobo,
    current.dto.currency
  );
  if (!check.valid || !check.promotion) {
    return NextResponse.json(
      { error: check.error || "Invalid promotional code." },
      { status: 400 }
    );
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { promoCode: check.promotion.code },
  });

  const updated = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: updated.dto });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  const cart = await getActiveCart(user?.id ?? null, false);
  if (cart) {
    await prisma.cart.update({
      where: { id: cart.id },
      data: { promoCode: null },
    });
  }

  const updated = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: updated.dto });
}
