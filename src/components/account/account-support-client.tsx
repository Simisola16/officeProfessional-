"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, Plus, RefreshCw, Send } from "lucide-react";
import type { EnquiryDTO } from "@/lib/serializers";
import type { SafeUser } from "@/lib/auth";
import { ENQUIRY_STATUS_META, PRIORITY_META } from "@/lib/status-labels";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { useToast } from "@/components/providers/toast-provider";

export function AccountSupportClient({
  user,
  initialEnquiries,
}: {
  user: SafeUser;
  initialEnquiries: EnquiryDTO[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [createdTickets, setCreatedTickets] = React.useState<EnquiryDTO[]>([]);
  const [syncedTickets, setSyncedTickets] = React.useState<EnquiryDTO[] | null>(
    null
  );
  const [updatedTickets, setUpdatedTickets] = React.useState<
    Record<string, EnquiryDTO>
  >({});
  const [replyDrafts, setReplyDrafts] = React.useState<Record<string, string>>(
    {}
  );
  const [replyingId, setReplyingId] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);

  const refreshTickets = React.useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch("/api/enquiries", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { enquiries?: EnquiryDTO[] };
      if (Array.isArray(data.enquiries)) {
        setSyncedTickets(data.enquiries);
        setUpdatedTickets({});
        setCreatedTickets([]);
      }
    } catch {
      // ignore transient network polling errors
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      void refreshTickets(false);
    }, 15_000);
    return () => window.clearInterval(id);
  }, [refreshTickets]);

  const enquiries = React.useMemo(() => {
    const source = syncedTickets ?? initialEnquiries;
    const seen = new Set<string>();
    const merged: EnquiryDTO[] = [];
    for (const item of [...createdTickets, ...source]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(updatedTickets[item.id] ?? item);
    }
    return merged;
  }, [createdTickets, syncedTickets, initialEnquiries, updatedTickets]);

  const handleCustomerReply = async (e: React.FormEvent, enquiryId: string) => {
    e.preventDefault();
    const msg = (replyDrafts[enquiryId] || "").trim();
    if (msg.length < 2) {
      toast({
        title: "Reply too short",
        description: "Please enter a reply message.",
        tone: "error",
      });
      return;
    }

    setReplyingId(enquiryId);
    try {
      const res = await fetch(`/api/enquiries/${enquiryId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = (await res.json()) as {
        enquiry?: EnquiryDTO;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        toast({
          title: "Could not send reply",
          description: data.error,
          tone: "error",
        });
        return;
      }
      setUpdatedTickets((prev) => ({
        ...prev,
        [enquiryId]: data.enquiry!,
      }));
      setReplyDrafts((prev) => ({ ...prev, [enquiryId]: "" }));
      toast({ title: "Reply sent", tone: "success" });
      router.refresh();
    } catch {
      toast({
        title: "Network error",
        description: "Unable to send reply right now.",
        tone: "error",
      });
    } finally {
      setReplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Support Tickets &amp; Enquiries
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Open new tickets, view replies from our licensing &amp; technical
            support team, and follow up directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void refreshTickets(true)}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                New Support Ticket
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Open a Support Ticket</DialogTitle>
              <DialogDescription>
                Include an order number if your question relates to a purchase
                or activation.
              </DialogDescription>
            </DialogHeader>
            <EnquiryForm
              type="SUPPORT"
              defaultUser={user}
              onSubmitted={(_ref, created) => {
                if (created) {
                  setCreatedTickets((prev) => [created, ...prev]);
                }
                setOpen(false);
                toast({
                  title: "Support ticket opened",
                  description: `Reference: ${_ref}`,
                  tone: "success",
                });
                router.refresh();
              }}
            />
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="enterprise-card flex flex-col items-center justify-center gap-3 p-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
            <LifeBuoy className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0B1F3A]">
              No support tickets yet
            </p>
            <p className="max-w-sm text-xs text-[#516275]">
              Need help with domain DNS, Microsoft 365 setup, or an order? Open
              a ticket and our team will respond here.
            </p>
          </div>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Open First Ticket
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => {
            const sMeta = ENQUIRY_STATUS_META[enq.status] ?? {
              label: enq.status,
              tone: "neutral" as const,
            };
            const pMeta = PRIORITY_META[enq.priority] ?? {
              label: enq.priority,
              tone: "neutral" as const,
            };
            const isClosed = enq.status === "CLOSED";
            const draft = replyDrafts[enq.id] || "";
            const isSending = replyingId === enq.id;

            return (
              <div key={enq.id} className="enterprise-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0078D4]">
                        {enq.reference}
                      </span>
                      <Badge variant="neutral">{enq.type}</Badge>
                      {enq.orderNumber ? (
                        <span className="font-mono text-[11px] text-[#516275]">
                          Order: {enq.orderNumber}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                      {enq.subject}
                    </h2>
                    <p className="text-xs text-[#516275]">
                      Opened {formatDateTime(enq.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                  </div>
                </div>

                <p className="rounded-lg border border-[#E9EEF5] bg-[#F7F9FC] p-3.5 text-sm text-[#263445] whitespace-pre-line">
                  {enq.message}
                </p>

                {enq.responses && enq.responses.length > 0 ? (
                  <div className="space-y-2.5 border-t border-[#E9EEF5] pt-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                      Conversation ({enq.responses.length})
                    </p>
                    {enq.responses.map((r) => (
                      <div
                        key={r.id}
                        className={
                          r.isStaff
                            ? "rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-3.5 text-sm text-[#1E3A5F]"
                            : "rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm text-[#263445]"
                        }
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1F3A]">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{r.authorName}</span>
                            <Badge
                              variant={r.isStaff ? "default" : "neutral"}
                              className="px-1.5 py-0 text-[10px]"
                            >
                              {r.isStaff ? "Support Team" : "You"}
                            </Badge>
                          </span>
                          <span className="font-normal text-[#516275]">
                            {formatDateTime(r.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-line">{r.message}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {!isClosed ? (
                  <form
                    onSubmit={(e) => handleCustomerReply(e, enq.id)}
                    className="space-y-2.5 border-t border-[#E9EEF5] pt-3.5"
                  >
                    <Textarea
                      rows={2}
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [enq.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a follow-up reply..."
                    />
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        disabled={isSending || !draft.trim()}
                      >
                        <Send className="h-3.5 w-3.5" />
                        {isSending ? "Sending..." : "Send Reply"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="border-t border-[#E9EEF5] pt-3 text-xs text-[#64748B]">
                    This ticket is closed. Open a new ticket if you need further
                    assistance.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
