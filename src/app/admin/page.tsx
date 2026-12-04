import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  FileSpreadsheet,
  MessageSquare,
  ShoppingBag,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKobo, koboToNumber } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import {
  ENQUIRY_STATUS_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  QUOTE_STATUS_META,
} from "@/lib/status-labels";
import {
  serializeEnquiry,
  serializeOrder,
  serializeQuote,
} from "@/lib/serializers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    revenueAgg,
    openEnquiries,
    pendingQuotes,
    totalCustomers,
    unconfiguredProducts,
    recentOrdersRaw,
    recentEnquiriesRaw,
    recentQuotesRaw,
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
    prisma.product.count({
      where: { pricingStatus: "UNCONFIGURED", isActive: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { items: true },
    }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.quoteRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const revenueKobo =
    koboToNumber(revenueAgg.reduce((acc, o) => acc + o.totalKobo, 0n)) ?? 0;
  const recentOrders = recentOrdersRaw.map((o) => serializeOrder(o, true));
  const recentEnquiries = recentEnquiriesRaw.map(serializeEnquiry);
  const recentQuotes = recentQuotesRaw.map(serializeQuote);

  const kpis = [
    {
      label: "Total Orders",
      value: String(totalOrders),
      icon: ShoppingBag,
      href: "/admin/orders",
      accent: "text-[#0078D4]",
    },
    {
      label: "Verified Revenue",
      value: formatKobo(revenueKobo, "USD"),
      icon: DollarSign,
      href: "/admin/orders?paymentStatus=PAID",
      accent: "text-[#0F766E]",
    },
    {
      label: "Pending Orders",
      value: String(pendingOrders),
      icon: Clock,
      href: "/admin/orders",
      accent: "text-[#B45309]",
    },
    {
      label: "Completed Orders",
      value: String(completedOrders),
      icon: CheckCircle2,
      href: "/admin/orders?status=COMPLETED",
      accent: "text-[#0F766E]",
    },
    {
      label: "Open Enquiries",
      value: String(openEnquiries),
      icon: MessageSquare,
      href: "/admin/enquiries",
      accent: "text-[#0078D4]",
    },
    {
      label: "Active Quotes",
      value: String(pendingQuotes),
      icon: FileSpreadsheet,
      href: "/admin/quotes",
      accent: "text-[#0078D4]",
    },
    {
      label: "Registered Customers",
      value: String(totalCustomers),
      icon: Users,
      href: "/admin/customers",
      accent: "text-[#0B1F3A]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Live orders, verified revenue, customer enquiries, and catalogue
            readiness.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/content">Edit Homepage</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/products/new">Add Product</Link>
          </Button>
        </div>
      </div>

      {/* Operational readiness notices */}
      {unconfiguredProducts > 0 ? (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            <div>
              <p className="font-semibold text-[#78350F]">
                {unconfiguredProducts} active{" "}
                {unconfiguredProducts === 1 ? "plan lacks" : "plans lack"}{" "}
                published online pricing
              </p>
              <p className="mt-0.5 leading-relaxed">
                They currently display &ldquo;Custom Quote&rdquo; until you
                set monthly or annual USD rates.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0 bg-white">
            <Link href="/admin/products">Set Prices</Link>
          </Button>
        </div>
      ) : null}

      {/* KPI grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="enterprise-card enterprise-card-hover p-5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#516275]">
                <span>{kpi.label}</span>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <p className="mt-2.5 font-display text-2xl font-extrabold tabular-nums text-[#0B1F3A]">
                {kpi.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent transactions */}
      <div className="enterprise-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E9EEF5] px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Recent Orders &amp; Transactions
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0078D4] hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#516275]">
            No orders recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E9EEF5]">
            {recentOrders.map((o) => {
              const sMeta = ORDER_STATUS_META[o.status] ?? {
                label: o.status,
                tone: "neutral" as const,
              };
              const pMeta = PAYMENT_STATUS_META[o.paymentStatus] ?? {
                label: o.paymentStatus,
                tone: "neutral" as const,
              };
              return (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="flex flex-col gap-2 px-6 py-3.5 hover:bg-[#F7F9FC] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#0B1F3A]">
                      {o.orderNumber}
                    </p>
                    <p className="truncate text-xs text-[#516275]">
                      {o.customerName} · {o.customerEmail} ·{" "}
                      {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                    <span className="ml-1 font-display text-sm font-bold tabular-nums text-[#0B1F3A]">
                      {formatKobo(o.totalKobo, o.currency)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Enquiries & Quotes split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="enterprise-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E9EEF5] px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Recent Enquiries &amp; Tickets
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-[#0078D4] hover:underline"
            >
              Manage
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#516275]">
              No enquiries yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E9EEF5]">
              {recentEnquiries.map((e) => {
                const meta = ENQUIRY_STATUS_META[e.status] ?? {
                  label: e.status,
                  tone: "neutral" as const,
                };
                return (
                  <Link
                    key={e.id}
                    href="/admin/enquiries"
                    className="flex items-start justify-between gap-3 px-6 py-3.5 hover:bg-[#F7F9FC]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                        {e.subject}
                      </p>
                      <p className="truncate text-xs text-[#516275]">
                        {e.name} ({e.reference}) · {formatDate(e.createdAt)}
                      </p>
                    </div>
                    <Badge variant={meta.tone} className="shrink-0">
                      {meta.label}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="enterprise-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E9EEF5] px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Recent Quote Requests
            </h2>
            <Link
              href="/admin/quotes"
              className="text-xs font-semibold text-[#0078D4] hover:underline"
            >
              Manage
            </Link>
          </div>
          {recentQuotes.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#516275]">
              No quote requests yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E9EEF5]">
              {recentQuotes.map((q) => {
                const meta = QUOTE_STATUS_META[q.status] ?? {
                  label: q.status,
                  tone: "neutral" as const,
                };
                return (
                  <Link
                    key={q.id}
                    href="/admin/quotes"
                    className="flex items-start justify-between gap-3 px-6 py-3.5 hover:bg-[#F7F9FC]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                        {q.companyName}
                      </p>
                      <p className="truncate text-xs text-[#516275]">
                        {q.contactName} · {q.organizationSize} ·{" "}
                        {formatDate(q.createdAt)}
                      </p>
                    </div>
                    <Badge variant={meta.tone} className="shrink-0">
                      {meta.label}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
