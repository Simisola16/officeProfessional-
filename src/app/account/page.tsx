import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Inbox,
  KeyRound,
  LifeBuoy,
  Package,
  Search,
} from "lucide-react";
import { MICROSOFT_ADMIN_CENTER_URL } from "@/config/brand";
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

  const kpis = [
    {
      label: "Total Orders",
      value: ordersCount,
      hint: "Purchases & invoice requests",
      href: "/account/orders",
      icon: Package,
      iconWrap: "bg-[#EFF6FC] text-[#0078D4] border-[#C7E0F4]",
    },
    {
      label: "Active Subscriptions",
      value: activeSubsCount,
      hint: "Microsoft 365 tenant seats",
      href: "/account/subscriptions",
      icon: KeyRound,
      iconWrap: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
    },
    {
      label: "Open Support Tickets",
      value: openTicketsCount,
      hint: "Active licensing & setup help",
      href: "/account/support",
      icon: LifeBuoy,
      iconWrap: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    },
  ];

  return (
    <div className="space-y-6">
      {sp.error === "forbidden" ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]"
        >
          You do not have administrator permissions to access that area.
        </div>
      ) : null}

      {/* Account welcome header */}
      <section
        style={{
          background:
            "radial-gradient(circle at 86% 20%, rgba(56, 189, 248, 0.2), transparent 46%), linear-gradient(145deg, #061022 0%, #0b1c39 60%, #07142b 100%)",
        }}
        className="rounded-2xl border border-[#1A3558] px-6 py-6 text-white shadow-[0_14px_36px_-16px_rgba(6,16,34,0.45)]"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
              Customer Workspace
            </p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              Welcome back, {user.fullName.split(" ")[0]}
            </h1>
            <p className="text-sm text-slate-300">
              Manage your Microsoft 365 orders, active subscriptions, and
              support requests from one portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              size="sm"
              asChild
              className="border-white/25 bg-white/10 text-white hover:border-white/45 hover:bg-white/18 hover:text-white"
            >
              <a
                href={MICROSOFT_ADMIN_CENTER_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Go to Microsoft Admin Center
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="border-white/25 bg-white/10 text-white hover:border-white/45 hover:bg-white/18 hover:text-white"
            >
              <Link href="/orders/track">
                <Search className="h-3.5 w-3.5" />
                Track Order
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/microsoft-365">
                Browse Plans
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="enterprise-card enterprise-card-hover group p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                    {kpi.label}
                  </span>
                  <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#0B1F3A]">
                    {kpi.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${kpi.iconWrap}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 border-t border-[#F1F5F9] pt-2.5 text-[11.5px] text-[#516275] transition-colors group-hover:text-[#0078D4]">
                {kpi.hint}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent orders */}
      <div className="enterprise-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E9EEF5] bg-[#FAFBFD] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Recent Orders
            </h2>
            <p className="text-xs text-[#516275]">
              Track payment verification and activation progress
            </p>
          </div>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0078D4] transition-colors hover:bg-[#EFF6FC]"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                No orders placed yet
              </p>
              <p className="max-w-sm text-xs text-[#516275]">
                Compare Microsoft 365 plans or request a custom business
                quotation to get started.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button size="sm" asChild>
                <Link href="/microsoft-365">Explore Plans</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/business-solutions#quote-form">
                  Request a Quote
                </Link>
              </Button>
            </div>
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
                  className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-[#F7FAFE] sm:flex-row sm:items-center sm:justify-between"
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
