import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { serializeSubscription } from "@/lib/serializers";
import { SUBSCRIPTION_STATUS_META } from "@/lib/status-labels";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Subscriptions",
};

export default async function AccountSubscriptionsPage() {
  const user = await requireAuth("/account/subscriptions");

  const rows = await prisma.customerSubscription.findMany({
    where: {
      OR: [
        { userId: user.id },
        { customerEmail: { equals: user.email, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  const subscriptions = rows.map(serializeSubscription);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Subscriptions
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Microsoft 365 subscription records recorded by our licensing team
            upon order fulfilment.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/business-solutions#quote-form">
            Request Renewal / Add Seats
          </Link>
        </Button>
      </div>

      {subscriptions.length === 0 ? (
        <div className="enterprise-card p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F9FC] border border-[#DCE4EE] text-[#516275]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            No subscription records yet
          </h2>
          <p className="mx-auto max-w-md text-xs text-[#516275]">
            Once your order is manually verified and provisioned by our team,
            your plan summary, seat count, domain, and renewal date will appear
            here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subscriptions.map((sub) => {
            const meta = SUBSCRIPTION_STATUS_META[sub.status] ?? {
              label: sub.status,
              tone: "neutral" as const,
            };
            return (
              <div key={sub.id} className="enterprise-card p-6 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                      {sub.planName}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#516275]">
                      {sub.seatCount} {sub.seatCount === 1 ? "seat" : "seats"} ·{" "}
                      {sub.billingCycle === "ANNUAL" ? "Annual" : "Monthly"}
                    </p>
                  </div>
                  <Badge variant={meta.tone}>{meta.label}</Badge>
                </div>

                <dl className="grid grid-cols-2 gap-3 border-t border-[#E9EEF5] pt-3 text-xs">
                  <div>
                    <dt className="text-[#516275]">Tenant Domain</dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#0B1F3A]">
                      {sub.tenantDomain || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#516275]">Start Date</dt>
                    <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                      {formatDate(sub.startsAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#516275]">Renewal Date</dt>
                    <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                      {formatDate(sub.renewsAt)}
                    </dd>
                  </div>
                </dl>

                {sub.activationNotes ? (
                  <div className="rounded-md border border-[#C7E0F4] bg-[#EFF6FC] p-3 text-xs text-[#1E3A5F] whitespace-pre-line">
                    {sub.activationNotes}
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
