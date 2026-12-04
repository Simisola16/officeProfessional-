"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { OrderDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: OrderDTO[];
}) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [payFilter, setPayFilter] = React.useState("ALL");

  const filtered = initialOrders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (payFilter !== "ALL" && o.paymentStatus !== payFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        (o.companyName || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Orders &amp; Manual Fulfilment
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Review verified payments, process manual Microsoft 365 provisioning,
          and publish customer activation instructions.
        </p>
      </div>

      <div className="enterprise-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C90]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, name, email, company..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div className="w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Order Statuses</SelectItem>
                {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-40">
            <Select value={payFilter} onValueChange={setPayFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payments</SelectItem>
                {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="enterprise-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#516275]">
            No orders match the selected filters.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Fulfilment</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => {
                const sMeta = ORDER_STATUS_META[o.status] ?? {
                  label: o.status,
                  tone: "neutral" as const,
                };
                const pMeta = PAYMENT_STATUS_META[o.paymentStatus] ?? {
                  label: o.paymentStatus,
                  tone: "neutral" as const,
                };
                return (
                  <TableRow key={o.id}>
                    <TableCell>
                      <p className="font-mono text-xs font-bold text-[#0B1F3A]">
                        {o.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#516275]">
                        {formatDateTime(o.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold text-[#0B1F3A]">
                        {o.customerName}
                      </p>
                      <p className="text-[11px] text-[#516275]">
                        {o.customerEmail}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-[#516275] whitespace-nowrap">
                      {o.paymentProvider.replace("_", " ")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={pMeta.tone}>{pMeta.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={sMeta.tone}>{sMeta.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatKobo(o.totalKobo, o.currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/orders/${o.id}`}>
                          Open
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
