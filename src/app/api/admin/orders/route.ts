import { NextResponse, type NextRequest } from "next/server";
import type { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";

export async function GET(req: NextRequest) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status")?.trim() || "";
  const paymentStatus = sp.get("paymentStatus")?.trim() || "";
  const q = sp.get("q")?.trim() || "";

  const where: Prisma.OrderWhereInput = {};
  if (status && status !== "ALL") {
    where.status = status as OrderStatus;
  }
  if (paymentStatus && paymentStatus !== "ALL") {
    where.paymentStatus = paymentStatus as PaymentStatus;
  }
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerEmail: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { companyName: { contains: q, mode: "insensitive" } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    include: { items: true, transactions: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({
    orders: orders.map((o) => serializeOrder(o, true)),
  });
}
