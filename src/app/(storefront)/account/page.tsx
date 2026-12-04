import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, KeyRound, LifeBuoy, Package } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { formatKobo } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "@/lib/status-labels";
import { serializeOrder } from "@/lib/serializers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account Overview",
};

export default async function AccountOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const user = await requireAuth("/account");

  const [ordersCount, activeSubsCount, openTicketsCount, recentOrdersRaw] =
    await Promise.all([
      prisma.order.count({
        where: {
          OR: [
            { userId: user.id },
            { customerEmail: { equals: user.email, mode: "insensitive" } },
          ],
        },
      }),
      prisma.customerSubscription.count({
        where: {
          OR: [
            { userId: user.id },
            { customerEmail: { equals: user.email, mode: "insensitive" } },
          ],
          status: { in: ["ACTIVE", "PENDING_ACTIVATION", "RENEWAL_DUE"] },
        },
      }),
      prisma.enquiry.count({
        where: {
          OR: [
            { userId: user.id },
            { email: { equals: user.email, mode: "insensitive" } },
          ],
          status: { in: ["NEW", "IN_PROGRESS"] },
        },
      }),
      prisma.order.findMany({
        where: {
          OR: [
            { userId: user.id },
            { customerEmail: { equals: user.email, mode: "insensitive" } },
          ],
        },
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const recentOrders = recentOrdersRaw.map((o) => serializeOrder(o, false));

  return (
    <div className="space-y-6">
      {sp.error === "forbidden" ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]"
        >
          You do not have administrator permissions to access that area.
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Welcome back, {user.fullName.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Review your Microsoft 365 orders, active subscriptions, and support
            tickets.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/microsoft-365">
            Browse Plans
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/account/orders"
          className="enterprise-card enterprise-card-hover p-5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#516275]">
            <span>Total Orders</span>
            <Package className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0B1F3A]">
            {ordersCount}
          </p>
        </Link>

        <Link
          href="/account/subscriptions"
          className="enterprise-card enterprise-card-hover p-5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#516275]">
            <span>Subscriptions</span>
            <KeyRound className="h-4 w-4 text-[#0F766E]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0B1F3A]">
            {activeSubsCount}
          </p>
        </Link>

        <Link
          href="/account/support"
          className="enterprise-card enterprise-card-hover p-5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#516275]">
            <span>Open Support Tickets</span>
            <LifeBuoy className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0B1F3A]">
            {openTicketsCount}
          </p>
        </Link>
      </div>

      {/* Recent orders */}
      <div className="enterprise-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E9EEF5] px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Recent Orders
          </h2>
          <Link
            href="/account/orders"
            className="text-xs font-semibold text-[#0078D4] hover:underline"
          >
            View all
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#516275]">
            You haven&apos;t placed any orders yet.{" "}
            <Link
              href="/microsoft-365"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Explore Microsoft 365 plans
            </Link>{" "}
            or{" "}
            <Link
              href="/business-solutions#quote-form"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              request a quote
            </Link>
            .
          </div>
        ) : (
          <div className="divide-y divide-[#E9EEF5]">
            {recentOrders.map((order) => {
              const sMeta = ORDER_STATUS_META[order.status] ?? {
                label: order.status,
                tone: "neutral" as const,
              };
              const pMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? {
                label: order.paymentStatus,
                tone: "neutral" as const,
              };
              return (
                <Link
                  key={order.id}
                  href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                  className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-[#F7F9FC] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#0B1F3A]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#516275]">
                      {formatDate(order.createdAt)} ·{" "}
                      {(order.items ?? []).length}{" "}
                      {(order.items ?? []).length === 1 ? "line item" : "line items"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                    <span className="ml-2 font-display text-sm font-bold tabular-nums text-[#0B1F3A]">
                      {formatKobo(order.totalKobo, order.currency)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
