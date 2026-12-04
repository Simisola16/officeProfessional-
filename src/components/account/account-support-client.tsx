"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { EnquiryDTO } from "@/lib/serializers";
import type { SafeUser } from "@/lib/auth";
import { ENQUIRY_STATUS_META, PRIORITY_META } from "@/lib/status-labels";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EnquiryForm } from "@/components/forms/enquiry-form";

export function AccountSupportClient({
  user,
  initialEnquiries,
}: {
  user: SafeUser;
  initialEnquiries: EnquiryDTO[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Support Tickets &amp; Enquiries
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Review conversations and replies from our licensing and technical
            support team.
          </p>
        </div>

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
              onSubmitted={() => {
                router.refresh();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {initialEnquiries.length === 0 ? (
        <div className="enterprise-card p-10 text-center text-sm text-[#516275]">
          You have no support tickets or enquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {initialEnquiries.map((enq) => {
            const sMeta = ENQUIRY_STATUS_META[enq.status] ?? {
              label: enq.status,
              tone: "neutral" as const,
            };
            const pMeta = PRIORITY_META[enq.priority] ?? {
              label: enq.priority,
              tone: "neutral" as const,
            };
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

                <p className="rounded-lg bg-[#F7F9FC] border border-[#E9EEF5] p-3.5 text-sm text-[#263445] whitespace-pre-line">
                  {enq.message}
                </p>

                {enq.responses && enq.responses.length > 0 ? (
                  <div className="space-y-2.5 border-t border-[#E9EEF5] pt-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#516275]">
                      Team Responses ({enq.responses.length})
                    </p>
                    {enq.responses.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-3.5 text-sm text-[#1E3A5F]"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1F3A]">
                          <span>{r.authorName} (Support Team)</span>
                          <span className="font-normal text-[#516275]">
                            {formatDateTime(r.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-line">{r.message}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
