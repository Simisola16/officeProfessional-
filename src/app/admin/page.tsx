import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  MessageSquare,
  Plus,
  Settings2,
  ShoppingBag,
  Users,
} from "lucide-react";
import { MICROSOFT_ADMIN_CENTER_URL } from "@/config/brand";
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
    totalProducts,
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
    prisma.product.count({ where: { isActive: true } }),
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

  const primaryKpis = [
    {
      label: "Verified Revenue",
      value: formatKobo(revenueKobo, "USD"),
      hint: `${revenueAgg.length} paid ${revenueAgg.length === 1 ? "order" : "orders"}`,
      icon: DollarSign,
      href: "/admin/orders?paymentStatus=PAID",
      iconWrap: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    },
    {
      label: "Pending Fulfilment",
      value: String(pendingOrders),
      hint: "Awaiting payment or provisioning",
      icon: Clock,
      href: "/admin/orders",
      iconWrap: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    },
    {
      label: "Completed Orders",
      value: String(completedOrders),
      hint: `Out of ${totalOrders} total orders`,
      icon: CheckCircle2,
      href: "/admin/orders?status=COMPLETED",
      iconWrap: "bg-[#EFF6FC] text-[#0078D4] border-[#C7E0F4]",
    },
    {
      label: "Total Orders",
      value: String(totalOrders),
      hint: "All-time checkout & invoice orders",
      icon: ShoppingBag,
      href: "/admin/orders",
      iconWrap: "bg-[#F1F5F9] text-[#0B1F3A] border-[#CBD5E1]",
    },
  ];

  const secondaryKpis = [
    {
      label: "Open Enquiries",
      value: String(openEnquiries),
      hint: "Contact & support tickets",
      icon: MessageSquare,
      href: "/admin/enquiries",
      iconWrap: "bg-[#EFF6FC] text-[#0078D4] border-[#C7E0F4]",
    },
    {
      label: "Active Quotes",
      value: String(pendingQuotes),
      hint: "New & reviewing pipeline",
      icon: FileSpreadsheet,
      href: "/admin/quotes",
      iconWrap: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    },
    {
      label: "Registered Customers",
      value: String(totalCustomers),
      hint: `${totalProducts} active catalogue plans`,
      icon: Users,
      href: "/admin/customers",
      iconWrap: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive hero summary bar */}
      <section
        style={{
          background:
            "radial-gradient(circle at 88% 20%, rgba(56, 189, 248, 0.2), transparent 46%), linear-gradient(145deg, #061022 0%, #0b1c39 60%, #07142b 100%)",
        }}
        className="relative overflow-hidden rounded-2xl border border-[#1A3558] px-6 py-6 text-white shadow-[0_14px_36px_-16px_rgba(6,16,34,0.45)] sm:px-7"
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#BAE6FD]">
              <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
              Operations &amp; Licensing Command
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              Dashboard Overview
            </h1>
            <p className="max-w-2xl text-sm text-slate-300">
              Monitor verified revenue, manual licensing fulfilment queues,
              customer enquiries, and Microsoft 365 catalogue readiness.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              <Link href="/admin/content">
                <Settings2 className="h-3.5 w-3.5" />
                Edit Homepage
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/products/new">
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Operational readiness notice */}
      {unconfiguredProducts > 0 ? (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#78350F]">
                {unconfiguredProducts} active{" "}
                {unconfiguredProducts === 1 ? "plan lacks" : "plans lack"}{" "}
                published online pricing
              </p>
              <p className="mt-0.5 leading-relaxed">
                Unpriced plans display &ldquo;Custom Quote&rdquo; until you
                publish monthly or annual rates in the product editor.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0 bg-white">
            <Link href="/admin/products">Configure Pricing</Link>
          </Button>
        </div>
      ) : null}

      {/* Primary KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="enterprise-card enterprise-card-hover group p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#0B1F3A] sm:text-[26px]">
                    {kpi.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${kpi.iconWrap}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 border-t border-[#F1F5F9] pt-2.5 text-[11.5px] text-[#516275] group-hover:text-[#0078D4] transition-colors">
                {kpi.hint}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Secondary KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {secondaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="enterprise-card enterprise-card-hover group flex items-center gap-4 p-4 sm:p-5"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${kpi.iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#516275]">
                  {kpi.label}
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-xl font-extrabold tabular-nums text-[#0B1F3A]">
                    {kpi.value}
                  </span>
                  <span className="truncate text-[11.5px] text-[#64748B]">
                    {kpi.hint}
                  </span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0078D4]" />
            </Link>
          );
        })}
      </div>

      {/* Recent transactions */}
      <div className="enterprise-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E9EEF5] bg-[#FAFBFD] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Recent Orders &amp; Transactions
            </h2>
            <p className="text-xs text-[#516275]">
              Latest customer purchases and manual invoice requests
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0078D4] transition-colors hover:bg-[#EFF6FC]"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-[#0B1F3A]">
              No orders recorded yet
            </p>
            <p className="max-w-sm text-xs text-[#516275]">
              Once customers submit orders or invoice requests, they will appear
              here for verification and fulfilment.
            </p>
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
              const itemCount = o.items?.length ?? 0;
              return (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="flex flex-col gap-2.5 px-6 py-4 transition-colors hover:bg-[#F7FAFE] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-xs font-bold text-[#0B1F3A]">
                        {o.orderNumber}
                      </p>
                      <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10.5px] font-medium text-[#475569]">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#516275]">
                      {o.customerName} · {o.customerEmail} ·{" "}
                      {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                    <span className="ml-1 min-w-[82px] text-right font-display text-sm font-bold tabular-nums text-[#0B1F3A]">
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
          <div className="flex items-center justify-between border-b border-[#E9EEF5] bg-[#FAFBFD] px-6 py-4">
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
            <div className="p-8 text-center text-xs text-[#516275]">
              No customer enquiries yet.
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
                    className="flex items-start justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-[#F7FAFE]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                        {e.subject}
                      </p>
                      <p className="truncate text-xs text-[#516275]">
                        {e.name} · <span className="font-mono">{e.reference}</span> ·{" "}
                        {formatDate(e.createdAt)}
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
          <div className="flex items-center justify-between border-b border-[#E9EEF5] bg-[#FAFBFD] px-6 py-4">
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
            <div className="p-8 text-center text-xs text-[#516275]">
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
                    className="flex items-start justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-[#F7FAFE]"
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
