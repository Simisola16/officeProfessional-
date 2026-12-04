"use client";

import * as React from "react";
import { Check, Pencil, RefreshCw, Send, X } from "lucide-react";
import type { EnquiryDTO } from "@/lib/serializers";
import { ENQUIRY_STATUS_META, PRIORITY_META } from "@/lib/status-labels";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const DISPLAY_NAME_STORAGE_KEY = "op_admin_reply_display_name";

function subscribeStoredDisplayName(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("op-admin-name-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("op-admin-name-change", callback);
  };
}

function getStoredDisplayName() {
  try {
    return window.localStorage.getItem(DISPLAY_NAME_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function AdminEnquiriesClient({
  initialEnquiries,
  defaultAuthorName = "Support Team",
}: {
  initialEnquiries: EnquiryDTO[];
  defaultAuthorName?: string;
}) {
  const { toast } = useToast();
  const [items, setItems] = React.useState(initialEnquiries);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [typeFilter, setTypeFilter] = React.useState("ALL");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialEnquiries[0]?.id ?? null
  );
  const storedDisplayName = React.useSyncExternalStore(
    subscribeStoredDisplayName,
    getStoredDisplayName,
    () => ""
  );
  const [draftAuthorName, setDraftAuthorName] = React.useState<string | null>(
    null
  );
  const authorName = draftAuthorName ?? (storedDisplayName || defaultAuthorName);
  const [replyText, setReplyText] = React.useState("");
  const [replyStatus, setReplyStatus] = React.useState("IN_PROGRESS");
  const [sendEmail, setSendEmail] = React.useState(true);
  const [sending, setSending] = React.useState(false);

  const [editingResponseId, setEditingResponseId] = React.useState<string | null>(
    null
  );
  const [editingResponseName, setEditingResponseName] = React.useState("");
  const [savingRename, setSavingRename] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  const refreshInbox = React.useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch("/api/admin/enquiries", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { enquiries?: EnquiryDTO[] };
      if (Array.isArray(data.enquiries)) {
        setItems(data.enquiries);
      }
    } catch {
      // ignore background poll failures
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      void refreshInbox(false);
    }, 15_000);
    return () => window.clearInterval(id);
  }, [refreshInbox]);

  const handleAuthorNameChange = (value: string) => {
    setDraftAuthorName(value);
    try {
      if (value.trim().length >= 2) {
        window.localStorage.setItem(DISPLAY_NAME_STORAGE_KEY, value.trim());
      } else if (!value.trim()) {
        window.localStorage.removeItem(DISPLAY_NAME_STORAGE_KEY);
      }
      window.dispatchEvent(new Event("op-admin-name-change"));
    } catch {
      // ignore storage errors
    }
  };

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
    const cleanName = authorName.trim() || defaultAuthorName;
    if (cleanName.length < 2) {
      toast({
        title: "Invalid display name",
        description: "Admin display name must be at least 2 characters.",
        tone: "error",
      });
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${active.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: replyText.trim(),
          status: replyStatus,
          authorName: cleanName,
          sendEmail,
        }),
      });
      const data = (await res.json()) as {
        enquiry?: EnquiryDTO;
        emailSent?: boolean;
        emailError?: string;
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
      toast({
        title: data.emailSent ? "Response saved & email sent" : "Response saved",
        description:
          sendEmail && !data.emailSent
            ? `Shown as "${cleanName}". Email alert could not be sent${
                data.emailError ? `: ${data.emailError}` : "."
              }`
            : `Displayed to customer as "${cleanName}".`,
        tone: "success",
      });
    } finally {
      setSending(false);
    }
  };

  const handleRenameResponse = async (responseId: string) => {
    if (!active) return;
    const clean = editingResponseName.trim();
    if (clean.length < 2) {
      toast({
        title: "Invalid display name",
        description: "Display name must be at least 2 characters.",
        tone: "error",
      });
      return;
    }
    setSavingRename(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${active.id}/reply`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responseId, authorName: clean }),
      });
      const data = (await res.json()) as {
        enquiry?: EnquiryDTO;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        toast({ title: "Rename failed", description: data.error, tone: "error" });
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === active.id ? data.enquiry! : item))
      );
      setEditingResponseId(null);
      toast({
        title: "Display name updated",
        description: `Client side now shows "${clean}".`,
        tone: "success",
      });
    } finally {
      setSavingRename(false);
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
            Review customer support tickets, post tracked replies, and customize
            the admin name shown to clients.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void refreshInbox(true)}
            className="h-9"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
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
                    setEditingResponseId(null);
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
                    Conversation ({active.responses.length})
                  </p>
                  {active.responses.map((r) => {
                    const isEditing = editingResponseId === r.id;
                    return (
                      <div
                        key={r.id}
                        className={
                          r.isStaff
                            ? "rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-3.5 text-sm text-[#1E3A5F]"
                            : "rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm text-[#263445]"
                        }
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0B1F3A]">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <Input
                                value={editingResponseName}
                                onChange={(e) =>
                                  setEditingResponseName(e.target.value)
                                }
                                maxLength={80}
                                className="h-7 w-48 bg-white text-xs"
                                placeholder="Admin display name"
                              />
                              <Button
                                type="button"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                disabled={savingRename}
                                onClick={() => handleRenameResponse(r.id)}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs"
                                onClick={() => setEditingResponseId(null)}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span>{r.authorName}</span>
                              <Badge
                                variant={r.isStaff ? "default" : "neutral"}
                                className="px-1.5 py-0 text-[10px]"
                              >
                                {r.isStaff ? "Admin / Support" : "Customer"}
                              </Badge>
                              {r.isStaff ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingResponseId(r.id);
                                    setEditingResponseName(r.authorName);
                                  }}
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#005A9E] hover:bg-white/70 cursor-pointer"
                                  title="Edit admin name shown to customer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Edit name
                                </button>
                              ) : null}
                            </div>
                          )}
                          <span className="font-normal text-[#516275]">
                            {formatDateTime(r.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-line">{r.message}</p>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <form
                onSubmit={handleReply}
                className="space-y-3 border-t border-[#E9EEF5] pt-4"
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="admin-display-name"
                    className="text-xs font-semibold text-[#0B1F3A]"
                  >
                    Admin Display Name (shown to customer)
                  </Label>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      id="admin-display-name"
                      value={authorName}
                      onChange={(e) => handleAuthorNameChange(e.target.value)}
                      maxLength={80}
                      placeholder={defaultAuthorName}
                      className="h-9 max-w-xs text-xs"
                    />
                    <span className="text-[11px] text-[#64748B]">
                      Saved automatically for your next reply.
                    </span>
                  </div>
                </div>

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
