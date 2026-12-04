import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  LifeBuoy,
  ShieldCheck,
} from "lucide-react";
import type { OrderDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  SUBSCRIPTION_STATUS_META,
} from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "PLACED", label: "Order Placed" },
  { key: "PAID", label: "Payment Verified" },
  { key: "PROVISIONING", label: "Provisioning" },
  { key: "COMPLETED", label: "Completed & Active" },
];

function getStepIndex(order: OrderDTO): number {
  if (order.status === "COMPLETED") return 3;
  if (order.status === "IN_PROVISIONING") return 2;
  if (order.status === "PAID_AWAITING_FULFILMENT" || order.paymentStatus === "PAID")
    return 1;
  return 0;
}

export function OrderStatusView({ order }: { order: OrderDTO }) {
  const statusMeta = ORDER_STATUS_META[order.status] ?? {
    label: order.status,
    tone: "neutral" as const,
  };
  const payMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? {
    label: order.paymentStatus,
    tone: "neutral" as const,
  };
  const stepIndex = getStepIndex(order);
  const isTerminalCancelled =
    order.status === "CANCELLED" || order.status === "REFUNDED";

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="enterprise-card p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
              Order Number
            </p>
            <h2 className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A]">
              {order.orderNumber}
            </h2>
            <p className="mt-1 text-xs text-[#516275]">
              Placed on {formatDateTime(order.createdAt)} · Method:{" "}
              <span className="font-medium text-[#263445]">
                {order.paymentProvider.replace("_", " ")}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusMeta.tone} className="px-2.5 py-1">
              {statusMeta.label}
            </Badge>
            <Badge variant={payMeta.tone} className="px-2.5 py-1">
              Payment: {payMeta.label}
            </Badge>
          </div>
        </div>

        {/* Visual fulfilment progress */}
        {!isTerminalCancelled ? (
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[#E9EEF5] pt-6 sm:grid-cols-4">
            {STEPS.map((st, idx) => {
              const reached = idx <= stepIndex;
              return (
                <div key={st.key} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                      reached
                        ? "border-[#0078D4] bg-[#0078D4] text-white"
                        : "border-[#CBD6E2] bg-[#F7F9FC] text-[#6B7C90]"
                    )}
                  >
                    {reached ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      reached ? "text-[#0B1F3A]" : "text-[#6B7C90]"
                    )}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {order.status === "QUOTE_REQUESTED" ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-4 text-xs leading-relaxed text-[#1E3A5F]">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
            <p>
              This order was submitted as a <strong>manual invoice request</strong>.
              Our licensing team will send official payment instructions to{" "}
              <strong>{order.customerEmail}</strong>. Fulfilment starts once
              settlement is confirmed.
            </p>
          </div>
        ) : null}

        {order.status === "PAID_AWAITING_FULFILMENT" ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-4 text-xs leading-relaxed text-[#115E59]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
            <p>
              Your payment has been verified server-side. Our team is manually
              reviewing your order and will post guided Microsoft 365 activation
              instructions here and via email.
            </p>
          </div>
        ) : null}
      </div>

      {/* Activation instructions once published by admin */}
      {order.activationInstructions ? (
        <div className="rounded-xl border border-[#C7E0F4] bg-[#EFF6FC] p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <KeyRound className="h-4 w-4 text-[#0078D4]" />
            Activation &amp; Onboarding Instructions
          </div>
          <p className="text-sm leading-relaxed text-[#1E3A5F] whitespace-pre-line">
            {order.activationInstructions}
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Order line items */}
        <div className="enterprise-card p-6 lg:col-span-7 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">
            Ordered Subscriptions
          </h3>
          <div className="divide-y divide-[#E9EEF5]">
            {(order.items ?? []).map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 py-3.5 first:pt-0 text-sm"
              >
                <div className="min-w-0">
                  <Link
                    href={`/microsoft-365/${item.productSlugSnapshot}`}
                    className="font-semibold text-[#0B1F3A] hover:text-[#0078D4]"
                  >
                    {item.productNameSnapshot}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#516275]">
                    {item.quantity} {item.quantity === 1 ? "seat" : "seats"} ×{" "}
                    {formatKobo(item.unitPriceKobo, order.currency)} (
                    {item.billingCycle === "ANNUAL" ? "Annual" : "Monthly"})
                  </p>
                  {item.subscriptionTermsSnapshot ? (
                    <p className="mt-1 text-[11px] text-[#516275]">
                      Terms: {item.subscriptionTermsSnapshot}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-[#0B1F3A]">
                  {formatKobo(item.lineTotalKobo, order.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-[#DCE4EE] pt-4 text-sm">
            <div className="flex justify-between text-[#516275]">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatKobo(order.subtotalKobo, order.currency)}
              </span>
            </div>
            {order.discountKobo > 0 ? (
              <div className="flex justify-between text-[#0F766E]">
                <span>Promo ({order.promoCode})</span>
                <span className="tabular-nums">
                  -{formatKobo(order.discountKobo, order.currency)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-[#E9EEF5] pt-2 text-base font-bold text-[#0B1F3A]">
              <span>Total</span>
              <span className="tabular-nums">
                {formatKobo(order.totalKobo, order.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Customer & Activity */}
        <div className="space-y-6 lg:col-span-5">
          <div className="enterprise-card p-6 space-y-3 text-sm">
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Customer Details
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#516275]">Name</dt>
                <dd className="font-medium text-[#0B1F3A] text-right">
                  {order.customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#516275]">Email</dt>
                <dd className="font-medium text-[#0B1F3A] text-right break-all">
                  {order.customerEmail}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#516275]">Phone</dt>
                <dd className="font-medium text-[#0B1F3A] text-right">
                  {order.customerPhone}
                </dd>
              </div>
              {order.companyName ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516275]">Company</dt>
                  <dd className="font-medium text-[#0B1F3A] text-right">
                    {order.companyName}
                  </dd>
                </div>
              ) : null}
              {order.tenantDomain ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516275]">Tenant Domain</dt>
                  <dd className="font-mono text-[#005A9E] text-right">
                    {order.tenantDomain}
                  </dd>
                </div>
              ) : null}
            </dl>
            <div className="pt-2">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link
                  href={`/support?order=${encodeURIComponent(order.orderNumber)}`}
                >
                  <LifeBuoy className="h-3.5 w-3.5" />
                  Need help with this order?
                </Link>
              </Button>
            </div>
          </div>

          {/* Recorded subscriptions */}
          {order.subscriptions && order.subscriptions.length > 0 ? (
            <div className="enterprise-card p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                Linked Subscriptions
              </h3>
              <div className="space-y-2.5">
                {order.subscriptions.map((sub) => {
                  const meta = SUBSCRIPTION_STATUS_META[sub.status] ?? {
                    label: sub.status,
                    tone: "neutral" as const,
                  };
                  return (
                    <div
                      key={sub.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#0B1F3A]">
                          {sub.planName}
                        </span>
                        <Badge variant={meta.tone}>{meta.label}</Badge>
                      </div>
                      <p className="text-[#516275]">
                        {sub.seatCount} seats · {sub.billingCycle.toLowerCase()}
                        {sub.tenantDomain ? ` · ${sub.tenantDomain}` : ""}
                      </p>
                      {sub.renewsAt ? (
                        <p className="text-[#516275]">
                          Renewal date: {formatDate(sub.renewsAt)}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Audit Timeline */}
      {order.events && order.events.length > 0 ? (
        <div className="enterprise-card p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">
            Order Activity Log
          </h3>
          <ol className="space-y-3 border-l-2 border-[#DCE4EE] pl-4">
            {order.events.map((ev) => (
              <li key={ev.id} className="relative text-xs">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#0078D4] ring-2 ring-white" />
                <p className="font-medium text-[#0B1F3A]">{ev.message}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#516275]">
                  <Clock className="h-3 w-3" />
                  {formatDateTime(ev.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}
