import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { buildCartDTO, getActiveCart } from "@/lib/cart";
import { cartAddItemSchema } from "@/lib/validators";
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

  const parsed = cartAddItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid cart item." },
      { status: 400 }
    );
  }

  const { productId, billingCycle, quantity } = parsed.data;
  if (!isValidObjectId(productId)) {
    return NextResponse.json({ error: "Product is unavailable." }, { status: 404 });
  }

  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true, category: { isActive: true } },
  });

  if (!product) {
    return NextResponse.json({ error: "Product is unavailable." }, { status: 404 });
  }

  const unitKobo =
    billingCycle === "ANNUAL" ? product.annualPriceKobo : product.monthlyPriceKobo;

  if (product.pricingStatus !== "CONFIGURED" || unitKobo === null || unitKobo <= 0n) {
    return NextResponse.json(
      {
        error:
          "Pricing for this plan and billing period has not been published yet. Please request a quote instead.",
      },
      { status: 400 }
    );
  }

  if (quantity < product.seatMinimum) {
    return NextResponse.json(
      { error: `Minimum quantity for this plan is ${product.seatMinimum}.` },
      { status: 400 }
    );
  }

  if (product.seatMaximum !== null && quantity > product.seatMaximum) {
    return NextResponse.json(
      {
        error: `Maximum online seat limit for this plan is ${product.seatMaximum}. Request a custom quote for larger orders.`,
      },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const cart = await getActiveCart(user?.id ?? null, true);
  if (!cart) {
    return NextResponse.json({ error: "Unable to initialize cart." }, { status: 500 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_billingCycle: {
        cartId: cart.id,
        productId: product.id,
        billingCycle,
      },
    },
  });

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (product.seatMaximum !== null && newQty > product.seatMaximum) {
      return NextResponse.json(
        {
          error: `Total seats for ${product.name} cannot exceed ${product.seatMaximum}.`,
        },
        { status: 400 }
      );
    }
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        billingCycle,
        quantity,
      },
    });
  }

  const { dto } = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: dto }, { status: 201 });
}
