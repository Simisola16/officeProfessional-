import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { koboToNumber } from "@/lib/money";

export async function GET(req: NextRequest) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const where: Prisma.UserWhereInput = {};
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { companyName: { contains: q, mode: "insensitive" } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      companyName: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: {
          orders: true,
          subscriptions: true,
          enquiries: true,
        },
      },
      orders: {
        where: { paymentStatus: "PAID" },
        select: { totalKobo: true },
      },
    },
  });

  return NextResponse.json({
    customers: users.map((u) => {
      const spend = u.orders.reduce((acc, o) => acc + o.totalKobo, 0n);
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        companyName: u.companyName,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
        orderCount: u._count.orders,
        subscriptionCount: u._count.subscriptions,
        enquiryCount: u._count.enquiries,
        verifiedSpendKobo: koboToNumber(spend) ?? 0,
      };
    }),
  });
}
