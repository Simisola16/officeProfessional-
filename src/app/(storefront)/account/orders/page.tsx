import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function AccountOrdersPage() {
  const user = await requireAuth("/account/orders");
  const rows = await prisma.order.findMany({
    where: {
      OR: [
        { userId: user.id },
        { customerEmail: { equals: user.email, mode: "insensitive" } },
      ],
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  const orders = rows.map((o) => serializeOrder(o, false));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Order History
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Track payment verification, fulfilment stage, and activation
          instructions for every purchase.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="enterprise-card p-10 text-center space-y-3">
          <p className="text-sm text-[#516275]">No orders found on your account.</p>
          <Button asChild size="sm">
            <Link href="/microsoft-365">Explore Plans</Link>
          </Button>
        </div>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const sMeta = ORDER_STATUS_META[order.status] ?? {
                  label: order.status,
                  tone: "neutral" as const,
                };
                const pMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? {
                  label: order.paymentStatus,
                  tone: "neutral" as const,
                };
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs font-semibold text-[#0B1F3A]">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell className="text-xs text-[#516275] whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-[#0B1F3A] whitespace-nowrap">
                      {formatKobo(order.totalKobo, order.currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link
                          href={`/orders/${encodeURIComponent(
                            order.orderNumber
                          )}`}
                        >
                          Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
