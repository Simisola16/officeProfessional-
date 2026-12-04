"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Plus, Save } from "lucide-react";
import type { OrderDTO, SubscriptionDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  SUBSCRIPTION_STATUS_META,
} from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/providers/toast-provider";

export function AdminOrderDetailClient({
  initialOrder,
  canEdit,
}: {
  initialOrder: OrderDTO;
  canEdit: boolean;
}) {
  const { toast } = useToast();
  const [order, setOrder] = React.useState(initialOrder);

  const [status, setStatus] = React.useState(order.status);
  const [activationInstructions, setActivationInstructions] = React.useState(
    order.activationInstructions || ""
  );
  const [adminNotes, setAdminNotes] = React.useState(order.adminNotes || "");
  const [notifyCustomer, setNotifyCustomer] = React.useState(false);
  const [manualRef, setManualRef] = React.useState("");
  const [confirmManualPay, setConfirmManualPay] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  // Record Customer Subscription form
  const firstItem = order.items?.[0];
  const [subPlanName, setSubPlanName] = React.useState(
    firstItem?.productNameSnapshot || ""
  );
  const [subSeats, setSubSeats] = React.useState(
    String(firstItem?.quantity || 1)
  );
  const [subCycle, setSubCycle] = React.useState<"MONTHLY" | "ANNUAL">(
    firstItem?.billingCycle || "ANNUAL"
  );
  const [subDomain, setSubDomain] = React.useState(order.tenantDomain || "");
  const [subStatus, setSubStatus] = React.useState("ACTIVE");
  const [subStarts, setSubStarts] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [subRenews, setSubRenews] = React.useState("");
  const [subNotes, setSubNotes] = React.useState("");
  const [savingSub, setSavingSub] = React.useState(false);

  const sMeta = ORDER_STATUS_META[order.status] ?? {
    label: order.status,
    tone: "neutral" as const,
  };
  const pMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? {
    label: order.paymentStatus,
    tone: "neutral" as const,
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          activationInstructions: activationInstructions.trim() || null,
          adminNotes: adminNotes.trim() || null,
          notifyCustomer,
          ...(confirmManualPay
            ? {
                confirmManualPayment: true,
                manualPaymentReference: manualRef.trim(),
              }
            : {}),
        }),
      });
      const data = (await res.json()) as { order?: OrderDTO; error?: string };
      if (!res.ok || !data.order) {
        toast({ title: "Update failed", description: data.error, tone: "error" });
        return;
      }
      setOrder(data.order);
      setStatus(data.order.status);
      setConfirmManualPay(false);
      setManualRef("");
      toast({ title: "Order updated", tone: "success" });
    } finally {
      setSaving(false);
    }
  };

  const handleRecordSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSavingSub(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: firstItem?.productId || null,
          planName: subPlanName,
          seatCount: Math.max(1, parseInt(subSeats, 10) || 1),
          billingCycle: subCycle,
          tenantDomain: subDomain.trim() || null,
          status: subStatus,
          startsAt: subStarts ? new Date(subStarts).toISOString() : null,
          renewsAt: subRenews ? new Date(subRenews).toISOString() : null,
          activationNotes: subNotes.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        subscription?: SubscriptionDTO;
        error?: string;
      };
      if (!res.ok || !data.subscription) {
        toast({ title: "Failed", description: data.error, tone: "error" });
        return;
      }
      setOrder((prev) => ({
        ...prev,
        subscriptions: [data.subscription!, ...(prev.subscriptions ?? [])],
      }));
      setSubNotes("");
      toast({
        title: "Subscription recorded",
        description: "Now visible in the customer's Account → Subscriptions tab.",
        tone: "success",
      });
    } finally {
      setSavingSub(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4" />
              Orders
            </Link>
          </Button>
          <div>
            <h1 className="font-mono text-xl font-bold text-[#0B1F3A] sm:text-2xl">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-[#516275]">
              Placed {formatDateTime(order.createdAt)} ·{" "}
              {order.paymentProvider.replace("_", " ")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={pMeta.tone} className="px-2.5 py-1">
            Payment: {pMeta.label}
          </Badge>
          <Badge variant={sMeta.tone} className="px-2.5 py-1">
            {sMeta.label}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Items, Customer, Transactions, Audit */}
        <div className="space-y-6 lg:col-span-7">
          <div className="enterprise-card p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Order Line Items
            </h2>
            <div className="divide-y divide-[#E9EEF5] text-sm">
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 py-3 first:pt-0"
                >
                  <div>
                    <p className="font-semibold text-[#0B1F3A]">
                      {item.productNameSnapshot}
                    </p>
                    <p className="text-xs text-[#516275]">
                      {item.quantity} seat(s) ×{" "}
                      {formatKobo(item.unitPriceKobo, order.currency)} ·{" "}
                      {item.billingCycle}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatKobo(item.lineTotalKobo, order.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1 border-t border-[#DCE4EE] pt-3 text-sm">
              <div className="flex justify-between text-[#516275]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatKobo(order.subtotalKobo, order.currency)}
                </span>
              </div>
              {order.discountKobo > 0 ? (
                <div className="flex justify-between text-[#0F766E]">
                  <span>Discount ({order.promoCode})</span>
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

          <div className="enterprise-card p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Customer &amp; Tenant Info
            </h2>
            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#516275]">Customer</dt>
                <dd className="font-semibold text-[#0B1F3A]">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-[#516275]">Email</dt>
                <dd className="font-semibold text-[#0B1F3A] break-all">
                  {order.customerEmail}
                </dd>
              </div>
              <div>
                <dt className="text-[#516275]">Phone</dt>
                <dd className="font-medium text-[#0B1F3A]">{order.customerPhone}</dd>
              </div>
              <div>
                <dt className="text-[#516275]">Company</dt>
                <dd className="font-medium text-[#0B1F3A]">
                  {order.companyName || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#516275]">Domain / Tenant</dt>
                <dd className="font-mono text-[#005A9E]">
                  {order.tenantDomain || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#516275]">Location</dt>
                <dd className="font-medium text-[#0B1F3A]">
                  {[order.billingCity, order.billingState, order.billingCountry]
                    .filter(Boolean)
                    .join(", ")}
                </dd>
              </div>
            </dl>
            {order.customerNotes ? (
              <div className="rounded-md bg-[#F7F9FC] border border-[#E9EEF5] p-3 text-xs text-[#263445]">
                <strong>Customer note:</strong> {order.customerNotes}
              </div>
            ) : null}
          </div>

          {/* Payment transactions ledger */}
          <div className="enterprise-card p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Payment Transactions Ledger
            </h2>
            {(order.transactions ?? []).length === 0 ? (
              <p className="text-xs text-[#516275]">
                No gateway transactions recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {order.transactions!.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-xs"
                  >
                    <div>
                      <p className="font-mono font-semibold text-[#0B1F3A]">
                        {t.reference}
                      </p>
                      <p className="text-[11px] text-[#516275]">
                        {t.provider} · {formatDateTime(t.createdAt)}
                        {t.verifiedAt
                          ? ` · Verified ${formatDateTime(t.verifiedAt)}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        {formatKobo(t.amountKobo, t.currency)}
                      </span>
                      <Badge
                        variant={
                          PAYMENT_STATUS_META[t.status]?.tone || "neutral"
                        }
                      >
                        {t.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit log */}
          <div className="enterprise-card p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Activity Trail
            </h2>
            <ol className="space-y-2.5 border-l-2 border-[#DCE4EE] pl-4 text-xs">
              {(order.events ?? []).map((ev) => (
                <li key={ev.id} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#0078D4] ring-2 ring-white" />
                  <p className="font-medium text-[#0B1F3A]">{ev.message}</p>
                  <p className="text-[11px] text-[#516275]">
                    {formatDateTime(ev.createdAt)}
                    {ev.actorName ? ` · by ${ev.actorName}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right: Manual Fulfilment Console & Subscription Recorder */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleUpdateOrder}
            className="enterprise-card p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Manual Fulfilment Console
            </h2>

            <div className="space-y-1.5">
              <Label>Order Status</Label>
              <Select
                value={status}
                onValueChange={setStatus}
                disabled={!canEdit}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {order.paymentProvider === "MANUAL_INVOICE" &&
            order.paymentStatus !== "PAID" &&
            canEdit ? (
              <div className="rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-3.5 space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] cursor-pointer">
                  <Checkbox
                    checked={confirmManualPay}
                    onCheckedChange={(v) => setConfirmManualPay(Boolean(v))}
                  />
                  Confirm offline invoice / bank settlement
                </label>
                {confirmManualPay ? (
                  <Input
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="Bank transfer / receipt reference *"
                    className="h-9 bg-white font-mono text-xs"
                    required
                  />
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="act-inst">
                Customer Activation Instructions (Visible to customer)
              </Label>
              <Textarea
                id="act-inst"
                rows={4}
                disabled={!canEdit}
                value={activationInstructions}
                onChange={(e) => setActivationInstructions(e.target.value)}
                placeholder="Provide clear Microsoft 365 onboarding steps, tenant sign-in link, or activation instructions..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adm-notes">Internal Admin Notes (Private)</Label>
              <Textarea
                id="adm-notes"
                rows={2}
                disabled={!canEdit}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Internal supplier PO or provisioning remarks..."
              />
            </div>

            {canEdit ? (
              <>
                <label className="flex items-center gap-2 text-xs font-medium text-[#263445] cursor-pointer">
                  <Checkbox
                    checked={notifyCustomer}
                    onCheckedChange={(v) => setNotifyCustomer(Boolean(v))}
                  />
                  Email status &amp; instructions update to customer (via Resend)
                </label>

                <Button type="submit" disabled={saving} className="w-full">
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Order Update"}
                </Button>
              </>
            ) : (
              <p className="text-xs text-[#516275]">
                Read-only view for Support Agents. Contact an Administrator to
                update fulfilment status.
              </p>
            )}
          </form>

          {/* Subscription Recorder */}
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#0078D4]" />
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Customer Subscriptions
              </h2>
            </div>

            {(order.subscriptions ?? []).length > 0 ? (
              <div className="space-y-2">
                {order.subscriptions!.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-3 text-xs space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B1F3A] flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
                        {s.planName}
                      </span>
                      <Badge
                        variant={
                          SUBSCRIPTION_STATUS_META[s.status]?.tone || "neutral"
                        }
                      >
                        {SUBSCRIPTION_STATUS_META[s.status]?.label || s.status}
                      </Badge>
                    </div>
                    <p className="text-[#435568]">
                      {s.seatCount} seats · {s.billingCycle}
                      {s.tenantDomain ? ` · ${s.tenantDomain}` : ""}
                      {s.renewsAt ? ` · Renews ${formatDate(s.renewsAt)}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {canEdit ? (
              <form
                onSubmit={handleRecordSubscription}
                className="space-y-3 border-t border-[#E9EEF5] pt-4"
              >
                <p className="text-xs font-semibold text-[#0B1F3A]">
                  Record Provisioned Subscription
                </p>
                <Input
                  required
                  value={subPlanName}
                  onChange={(e) => setSubPlanName(e.target.value)}
                  placeholder="Plan name"
                  className="h-9 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={1}
                    required
                    value={subSeats}
                    onChange={(e) => setSubSeats(e.target.value)}
                    placeholder="Seats"
                    className="h-9 text-xs"
                  />
                  <Select
                    value={subCycle}
                    onValueChange={(v) =>
                      setSubCycle(v as "MONTHLY" | "ANNUAL")
                    }
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="ANNUAL">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={subDomain}
                    onChange={(e) => setSubDomain(e.target.value)}
                    placeholder="Tenant domain"
                    className="h-9 font-mono text-xs"
                  />
                  <Select value={subStatus} onValueChange={setSubStatus}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SUBSCRIPTION_STATUS_META).map(([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Start Date</Label>
                    <Input
                      type="date"
                      value={subStarts}
                      onChange={(e) => setSubStarts(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Renewal Date</Label>
                    <Input
                      type="date"
                      value={subRenews}
                      onChange={(e) => setSubRenews(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
                <Textarea
                  rows={2}
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  placeholder="Optional activation summary shown in customer portal..."
                  className="text-xs"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  disabled={savingSub}
                  className="w-full"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {savingSub ? "Saving..." : "Add Subscription Record"}
                </Button>
              </form>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
