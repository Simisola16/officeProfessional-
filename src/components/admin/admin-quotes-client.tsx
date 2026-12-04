"use client";

import * as React from "react";
import { Save } from "lucide-react";
import type { QuoteRequestDTO } from "@/lib/serializers";
import { formatKobo, koboToMajorString } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { QUOTE_STATUS_META } from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/providers/toast-provider";

export function AdminQuotesClient({
  initialQuotes,
}: {
  initialQuotes: QuoteRequestDTO[];
}) {
  const { toast } = useToast();
  const [quotes, setQuotes] = React.useState(initialQuotes);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialQuotes[0]?.id ?? null
  );

  const filtered = quotes.filter(
    (q) => statusFilter === "ALL" || q.status === statusFilter
  );
  const active =
    filtered.find((q) => q.id === selectedId) ?? filtered[0] ?? null;

  const [editStatus, setEditStatus] = React.useState(active?.status || "NEW");
  const [editAmount, setEditAmount] = React.useState(
    koboToMajorString(active?.quotedAmountKobo)
  );
  const [editNotes, setEditNotes] = React.useState(active?.adminNotes || "");
  const [saving, setSaving] = React.useState(false);

  const selectQuote = (q: QuoteRequestDTO) => {
    setSelectedId(q.id);
    setEditStatus(q.status);
    setEditAmount(koboToMajorString(q.quotedAmountKobo));
    setEditNotes(q.adminNotes || "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/quotes/${active.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          quotedAmountNgn: editAmount.trim() || null,
          adminNotes: editNotes.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        quote?: QuoteRequestDTO;
        error?: string;
      };
      if (!res.ok || !data.quote) {
        toast({ title: "Save failed", description: data.error, tone: "error" });
        return;
      }
      setQuotes((prev) =>
        prev.map((q) => (q.id === active.id ? data.quote! : q))
      );
      toast({ title: "Quote request updated", tone: "success" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Business Quote Requests
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Review licensing, migration, and deployment quotations from
            organizations.
          </p>
        </div>
        <div className="w-40">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {Object.entries(QUOTE_STATUS_META).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="enterprise-card p-10 text-center text-sm text-[#516275]">
          No quote requests found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="enterprise-card overflow-hidden divide-y divide-[#E9EEF5] lg:col-span-5">
            {filtered.map((q) => {
              const meta = QUOTE_STATUS_META[q.status] ?? {
                label: q.status,
                tone: "neutral" as const,
              };
              const isSel = active?.id === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQuote(q)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    isSel ? "bg-[#EFF6FC]" : "hover:bg-[#F7F9FC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#0078D4]">
                      {q.reference}
                    </span>
                    <Badge variant={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-[#0B1F3A]">
                    {q.companyName}
                  </p>
                  <p className="truncate text-xs text-[#516275]">
                    {q.contactName} · {q.organizationSize}
                    {q.estimatedSeats ? ` · ${q.estimatedSeats} seats` : ""}
                  </p>
                  {q.quotedAmountKobo !== null ? (
                    <p className="mt-1 text-xs font-semibold tabular-nums text-[#0F766E]">
                      Quoted: {formatKobo(q.quotedAmountKobo, "USD")}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>

          {active ? (
            <div className="enterprise-card p-6 lg:col-span-7 space-y-5">
              <div className="border-b border-[#E9EEF5] pb-4">
                <span className="font-mono text-xs font-bold text-[#0078D4]">
                  {active.reference}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                  {active.companyName}
                </h2>
                <p className="text-xs text-[#516275]">
                  Submitted {formatDateTime(active.createdAt)}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#516275]">Contact</dt>
                  <dd className="font-semibold text-[#0B1F3A]">
                    {active.contactName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#516275]">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${active.email}`}
                      className="font-semibold text-[#0078D4] hover:underline break-all"
                    >
                      {active.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[#516275]">Phone</dt>
                  <dd className="font-medium text-[#0B1F3A]">{active.phone}</dd>
                </div>
                <div>
                  <dt className="text-[#516275]">Organization Size</dt>
                  <dd className="font-medium text-[#0B1F3A]">
                    {active.organizationSize}
                    {active.estimatedSeats
                      ? ` (${active.estimatedSeats} est. seats)`
                      : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#516275]">Billing Preference</dt>
                  <dd className="font-medium text-[#0B1F3A]">
                    {active.billingPreference || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#516275]">Domain / Timeline</dt>
                  <dd className="font-medium text-[#0B1F3A]">
                    {active.currentDomain || "None specified"} ·{" "}
                    {active.timeline || "—"}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 text-xs">
                <p className="font-semibold text-[#0B1F3A]">Required Services</p>
                <div className="flex flex-wrap gap-1.5">
                  {active.services.map((s) => (
                    <Badge key={s} variant="default">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              {active.interestedPlans.length > 0 ? (
                <div className="space-y-2 text-xs">
                  <p className="font-semibold text-[#0B1F3A]">
                    Interested Plans
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {active.interestedPlans.map((p) => (
                      <Badge key={p} variant="neutral">
                        {p}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {active.requirements ? (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 text-sm text-[#263445] whitespace-pre-line">
                  {active.requirements}
                </div>
              ) : null}

              <form
                onSubmit={handleSave}
                className="space-y-4 border-t border-[#E9EEF5] pt-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Pipeline Status</Label>
                    <Select value={editStatus} onValueChange={setEditStatus}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(QUOTE_STATUS_META).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            {v.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="q-amt">Quoted Total (USD)</Label>
                    <Input
                      id="q-amt"
                      inputMode="decimal"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      placeholder="e.g. 1500"
                      className="font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-notes">Internal Proposal Notes</Label>
                  <Textarea
                    id="q-notes"
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Record pricing assumptions, email sent date, follow-up action..."
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Update Quote"}
                </Button>
              </form>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
