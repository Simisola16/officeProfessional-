import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { koboToNumber } from "@/lib/money";
import {
  serializeEnquiry,
  serializeOrder,
  serializeQuote,
} from "@/lib/serializers";

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    revenueAgg,
    openEnquiries,
    pendingQuotes,
    totalCustomers,
    unconfiguredProducts,
    totalProducts,
    recentOrders,
    recentEnquiries,
    recentQuotes,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: {
        status: {
          in: [
            "PENDING_PAYMENT",
            "PAID_AWAITING_FULFILMENT",
            "IN_PROVISIONING",
            "QUOTE_REQUESTED",
          ],
        },
      },
    }),
    prisma.order.count({ where: { status: "COMPLETED" } }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { totalKobo: true },
    }),
    prisma.enquiry.count({ where: { status: { in: ["NEW", "IN_PROGRESS"] } } }),
    prisma.quoteRequest.count({ where: { status: { in: ["NEW", "REVIEWING"] } } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { pricingStatus: "UNCONFIGURED", isActive: true } }),
    prisma.product.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { items: true },
    }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.quoteRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return NextResponse.json({
    metrics: {
      totalOrders,
      pendingOrders,
      completedOrders,
      verifiedRevenueKobo:
        koboToNumber(
          revenueAgg.reduce((acc, o) => acc + o.totalKobo, 0n)
        ) ?? 0,
      openEnquiries,
      pendingQuotes,
      totalCustomers,
      unconfiguredProducts,
      totalProducts,
    },
    recentOrders: recentOrders.map((o) => serializeOrder(o, true)),
    recentEnquiries: recentEnquiries.map(serializeEnquiry),
    recentQuotes: recentQuotes.map(serializeQuote),
  });
}
