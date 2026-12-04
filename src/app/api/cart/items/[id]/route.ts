import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { buildCartDTO, getActiveCart } from "@/lib/cart";
import { cartUpdateItemSchema } from "@/lib/validators";
import { verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = cartUpdateItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const cart = await getActiveCart(user?.id ?? null, false);
  if (!cart) {
    return NextResponse.json({ error: "Cart not found." }, { status: 404 });
  }

  const item = await prisma.cartItem.findFirst({
    where: { id, cartId: cart.id },
    include: { product: true },
  });
  if (!item) {
    return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
  }

  const nextCycle = parsed.data.billingCycle ?? item.billingCycle;
  const nextQty = parsed.data.quantity ?? item.quantity;

  const targetPrice =
    nextCycle === "ANNUAL"
      ? item.product.annualPriceKobo
      : item.product.monthlyPriceKobo;

  if (targetPrice === null || targetPrice <= 0n) {
    return NextResponse.json(
      { error: `Selected billing period (${nextCycle.toLowerCase()}) is not configured.` },
      { status: 400 }
    );
  }

  if (nextQty < item.product.seatMinimum) {
    return NextResponse.json(
      { error: `Minimum quantity is ${item.product.seatMinimum}.` },
      { status: 400 }
    );
  }

  if (item.product.seatMaximum !== null && nextQty > item.product.seatMaximum) {
    return NextResponse.json(
      { error: `Maximum quantity is ${item.product.seatMaximum}.` },
      { status: 400 }
    );
  }

  if (nextCycle !== item.billingCycle) {
    const duplicate = await prisma.cartItem.findUnique({
      where: {
        cartId_productId_billingCycle: {
          cartId: cart.id,
          productId: item.productId,
          billingCycle: nextCycle,
        },
      },
    });
    if (duplicate) {
      const merged =
        item.product.seatMaximum !== null
          ? Math.min(item.product.seatMaximum, duplicate.quantity + nextQty)
          : duplicate.quantity + nextQty;
      await prisma.$transaction([
        prisma.cartItem.update({
          where: { id: duplicate.id },
          data: { quantity: merged },
        }),
        prisma.cartItem.delete({ where: { id: item.id } }),
      ]);
    } else {
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { billingCycle: nextCycle, quantity: nextQty },
      });
    }
  } else {
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: nextQty },
    });
  }

  const { dto } = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: dto });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
  }
  const user = await getCurrentUser();
  const cart = await getActiveCart(user?.id ?? null, false);
  if (!cart) {
    return NextResponse.json({ error: "Cart not found." }, { status: 404 });
  }

  await prisma.cartItem.deleteMany({
    where: { id, cartId: cart.id },
  });

  const { dto } = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: dto });
}
