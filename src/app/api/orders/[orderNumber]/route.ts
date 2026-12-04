import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { hashToken, timingSafeStringEqual } from "@/lib/security";
import { serializeOrder } from "@/lib/serializers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const token = req.nextUrl.searchParams.get("token")?.trim() || "";
  const user = await getCurrentUser();

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.toUpperCase() },
    include: {
      items: true,
      events: {
        orderBy: { createdAt: "asc" },
        include: { actor: { select: { fullName: true } } },
      },
      transactions: { orderBy: { createdAt: "desc" } },
      subscriptions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const isStaff = user ? isStaffRole(user.role) : false;
  const isOwner =
    user &&
    (order.userId === user.id ||
      order.customerEmail.toLowerCase() === user.email.toLowerCase());
  const hasValidToken =
    token.length >= 16 &&
    timingSafeStringEqual(hashToken(token), order.accessTokenHash);

  if (!isStaff && !isOwner && !hasValidToken) {
    return NextResponse.json(
      { error: "You are not authorized to view this order. Use Order Tracking with your email." },
      { status: 403 }
    );
  }

  return NextResponse.json({ order: serializeOrder(order, isStaff) });
}
