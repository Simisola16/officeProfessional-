"use client";

import * as React from "react";
import { Send } from "lucide-react";
import type { EnquiryDTO } from "@/lib/serializers";
import { ENQUIRY_STATUS_META, PRIORITY_META } from "@/lib/status-labels";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/providers/toast-provider";

export function AdminEnquiriesClient({
  initialEnquiries,
}: {
  initialEnquiries: EnquiryDTO[];
}) {
  const { toast } = useToast();
  const [items, setItems] = React.useState(initialEnquiries);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [typeFilter, setTypeFilter] = React.useState("ALL");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialEnquiries[0]?.id ?? null
  );
  const [replyText, setReplyText] = React.useState("");
  const [replyStatus, setReplyStatus] = React.useState("IN_PROGRESS");
  const [sendEmail, setSendEmail] = React.useState(true);
  const [sending, setSending] = React.useState(false);

  const filtered = items.filter((e) => {
    if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
    if (typeFilter !== "ALL" && e.type !== typeFilter) return false;
    return true;
  });

  const active =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  const updateMeta = async (
    id: string,
    patch: { status?: string; priority?: string }
  ) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { enquiry?: EnquiryDTO; error?: string };
    if (!res.ok || !data.enquiry) {
      toast({ title: "Update failed", description: data.error, tone: "error" });
      return;
    }
    setItems((prev) => prev.map((e) => (e.id === id ? data.enquiry! : e)));
    toast({ title: "Ticket updated", tone: "success" });
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${active.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: replyText.trim(),
          status: replyStatus,
          sendEmail,
        }),
      });
      const data = (await res.json()) as {
        enquiry?: EnquiryDTO;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        toast({ title: "Reply failed", description: data.error, tone: "error" });
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === active.id ? data.enquiry! : item))
      );
      setReplyText("");
      toast({ title: "Response saved", tone: "success" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Enquiries &amp; Support Inbox
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Review contact messages and customer support tickets, and post
            tracked replies.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="w-36">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                <SelectItem value="CONTACT">Contact</SelectItem>
                <SelectItem value="SUPPORT">Support</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-36">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {Object.entries(ENQUIRY_STATUS_META).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="enterprise-card p-10 text-center text-sm text-[#516275]">
          No enquiries match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* List */}
          <div className="enterprise-card overflow-hidden divide-y divide-[#E9EEF5] lg:col-span-5">
            {filtered.map((item) => {
              const sMeta = ENQUIRY_STATUS_META[item.status] ?? {
                label: item.status,
                tone: "neutral" as const,
              };
              const selected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setReplyStatus(
                      item.status === "NEW" ? "IN_PROGRESS" : item.status
                    );
                  }}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    selected ? "bg-[#EFF6FC]" : "hover:bg-[#F7F9FC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#0078D4]">
                      {item.reference}
                    </span>
                    <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-[#0B1F3A]">
                    {item.subject}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#516275]">
                    {item.name} · {item.type} · {formatDateTime(item.createdAt)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active detail */}
          {active ? (
            <div className="enterprise-card p-6 lg:col-span-7 space-y-5">
              <div className="flex flex-col justify-between gap-3 border-b border-[#E9EEF5] pb-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0078D4]">
                      {active.reference}
                    </span>
                    <Badge variant="neutral">{active.type}</Badge>
                    {active.orderNumber ? (
                      <Badge variant="outline" className="font-mono">
                        {active.orderNumber}
                      </Badge>
                    ) : null}
                  </div>
                  <h2 className="mt-1.5 font-display text-lg font-bold text-[#0B1F3A]">
                    {active.subject}
                  </h2>
                  <p className="text-xs text-[#516275]">
                    From <strong>{active.name}</strong> ({active.email})
                    {active.phone ? ` · ${active.phone}` : ""}
                    {active.companyName ? ` · ${active.companyName}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Select
                    value={active.status}
                    onValueChange={(v) => updateMeta(active.id, { status: v })}
                  >
                    <SelectTrigger className="h-8 w-32 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ENQUIRY_STATUS_META).map(([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={active.priority}
                    onValueChange={(v) => updateMeta(active.id, { priority: v })}
                  >
                    <SelectTrigger className="h-8 w-28 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PRIORITY_META).map(([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4 text-sm leading-relaxed text-[#263445] whitespace-pre-line">
                {active.message}
              </div>

              {active.responses && active.responses.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                    Responses
                  </p>
                  {active.responses.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-3.5 text-sm text-[#1E3A5F]"
                    >
                      <div className="flex justify-between text-xs font-semibold text-[#0B1F3A]">
                        <span>{r.authorName}</span>
                        <span className="font-normal text-[#516275]">
                          {formatDateTime(r.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line">{r.message}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <form
                onSubmit={handleReply}
                className="space-y-3 border-t border-[#E9EEF5] pt-4"
              >
                <Textarea
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a clear response to the customer..."
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Select value={replyStatus} onValueChange={setReplyStatus}>
                      <SelectTrigger className="h-9 w-36 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN_PROGRESS">Mark In Progress</SelectItem>
                        <SelectItem value="RESOLVED">Mark Resolved</SelectItem>
                        <SelectItem value="CLOSED">Mark Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <label className="flex items-center gap-2 text-xs text-[#263445] cursor-pointer">
                      <Checkbox
                        checked={sendEmail}
                        onCheckedChange={(v) => setSendEmail(Boolean(v))}
                      />
                      Send email copy
                    </label>
                  </div>
                  <Button type="submit" size="sm" disabled={sending}>
                    <Send className="h-3.5 w-3.5" />
                    {sending ? "Sending..." : "Send Reply"}
                  </Button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
