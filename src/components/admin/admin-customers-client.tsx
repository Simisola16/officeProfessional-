"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { formatKobo } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
import { useToast } from "@/components/providers/toast-provider";

interface CustomerRow {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  companyName: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  subscriptionCount: number;
  enquiryCount: number;
  verifiedSpendKobo: number;
}

export function AdminCustomersClient({
  initialCustomers,
  currentUserId,
  canManageRoles,
}: {
  initialCustomers: CustomerRow[];
  currentUserId: string;
  canManageRoles: boolean;
}) {
  const { toast } = useToast();
  const [customers, setCustomers] = React.useState(initialCustomers);
  const [query, setQuery] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = customers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.companyName || "").toLowerCase().includes(q)
    );
  });

  const patchUser = async (
    id: string,
    payload: { role?: string; isActive?: boolean }
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: { role: string; isActive: boolean };
        error?: string;
      };
      if (!res.ok || !data.user) {
        toast({ title: "Update failed", description: data.error, tone: "error" });
        return;
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, role: data.user!.role, isActive: data.user!.isActive }
            : c
        )
      );
      toast({ title: "User updated", tone: "success" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Customers &amp; Accounts
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Directory of registered customers and staff accounts.{" "}
          {canManageRoles
            ? "As Super Admin, you may assign staff roles or deactivate accounts."
            : "Role changes require Super Admin access."}
        </p>
      </div>

      <div className="enterprise-card p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C90]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, company..."
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      <div className="enterprise-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Company / Phone</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Verified Spend</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Active</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => {
              const isSelf = c.id === currentUserId;
              return (
                <TableRow key={c.id}>
                  <TableCell>
                    <p className="text-xs font-semibold text-[#0B1F3A]">
                      {c.fullName} {isSelf ? "(You)" : ""}
                    </p>
                    <p className="text-[11px] text-[#516275]">{c.email}</p>
                  </TableCell>
                  <TableCell className="text-xs text-[#516275]">
                    <p>{c.companyName || "—"}</p>
                    <p className="text-[11px]">{c.phone || ""}</p>
                  </TableCell>
                  <TableCell className="text-xs tabular-nums">
                    {c.orderCount} · {c.subscriptionCount} sub(s)
                  </TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">
                    {formatKobo(c.verifiedSpendKobo, "USD")}
                  </TableCell>
                  <TableCell>
                    {canManageRoles && !isSelf ? (
                      <div className="w-36">
                        <Select
                          value={c.role}
                          disabled={busyId === c.id}
                          onValueChange={(val) => patchUser(c.id, { role: val })}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(ROLE_LABELS).map(([k, v]) => (
                              <SelectItem key={k} value={k}>
                                {v}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <Badge
                        variant={c.role === "CUSTOMER" ? "neutral" : "default"}
                      >
                        {ROLE_LABELS[c.role] || c.role}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={c.isActive}
                      disabled={!canManageRoles || isSelf || busyId === c.id}
                      onCheckedChange={(val) =>
                        patchUser(c.id, { isActive: val })
                      }
                      aria-label={`Toggle active status for ${c.email}`}
                    />
                  </TableCell>
                  <TableCell className="text-xs text-[#516275] whitespace-nowrap">
                    {formatDate(c.createdAt)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
