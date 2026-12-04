"use client";

import * as React from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import type { PromotionDTO } from "@/lib/serializers";
import { formatKobo, koboToMajorString } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export function AdminPromotionsClient({
  initialPromotions,
}: {
  initialPromotions: PromotionDTO[];
}) {
  const { toast } = useToast();
  const [promos, setPromos] = React.useState(initialPromotions);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PromotionDTO | null>(null);

  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [discountType, setDiscountType] = React.useState<
    "PERCENTAGE" | "FIXED_KOBO"
  >("PERCENTAGE");
  const [discountValueInput, setDiscountValueInput] = React.useState("10");
  const [minOrderNgn, setMinOrderNgn] = React.useState("");
  const [maxDiscountNgn, setMaxDiscountNgn] = React.useState("");
  const [maxRedemptions, setMaxRedemptions] = React.useState("");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [showInBanner, setShowInBanner] = React.useState(false);
  const [bannerText, setBannerText] = React.useState("");
  const [bannerLink, setBannerLink] = React.useState("/microsoft-365");
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const openNew = () => {
    setEditing(null);
    setCode("");
    setName("");
    setDiscountType("PERCENTAGE");
    setDiscountValueInput("10");
    setMinOrderNgn("");
    setMaxDiscountNgn("");
    setMaxRedemptions("");
    setStartsAt("");
    setEndsAt("");
    setShowInBanner(false);
    setBannerText("");
    setBannerLink("/microsoft-365");
    setIsActive(true);
    setOpen(true);
  };

  const openEdit = (p: PromotionDTO) => {
    setEditing(p);
    setCode(p.code);
    setName(p.name);
    setDiscountType(p.discountType);
    setDiscountValueInput(
      p.discountType === "PERCENTAGE"
        ? String(p.discountValue)
        : koboToMajorString(p.discountValue)
    );
    setMinOrderNgn(koboToMajorString(p.minOrderKobo));
    setMaxDiscountNgn(koboToMajorString(p.maxDiscountKobo));
    setMaxRedemptions(p.maxRedemptions !== null ? String(p.maxRedemptions) : "");
    setStartsAt(p.startsAt ? p.startsAt.slice(0, 10) : "");
    setEndsAt(p.endsAt ? p.endsAt.slice(0, 10) : "");
    setShowInBanner(p.showInBanner);
    setBannerText(p.bannerText || "");
    setBannerLink(p.bannerLink || "/microsoft-365");
    setIsActive(p.isActive);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/promotions/${editing.id}`
        : "/api/admin/promotions";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          name,
          discountType,
          discountValueInput,
          minOrderNgn: minOrderNgn.trim() || null,
          maxDiscountNgn: maxDiscountNgn.trim() || null,
          maxRedemptions: maxRedemptions.trim()
            ? parseInt(maxRedemptions, 10)
            : null,
          startsAt: startsAt ? new Date(startsAt).toISOString() : null,
          endsAt: endsAt ? new Date(`${endsAt}T23:59:59.000Z`).toISOString() : null,
          showInBanner,
          bannerText: bannerText.trim() || null,
          bannerLink: bannerLink.trim() || null,
          isActive,
        }),
      });
      const data = (await res.json()) as {
        promotion?: PromotionDTO;
        error?: string;
      };
      if (!res.ok || !data.promotion) {
        toast({ title: "Save failed", description: data.error, tone: "error" });
        return;
      }
      if (editing) {
        setPromos((prev) =>
          prev.map((p) => (p.id === editing.id ? data.promotion! : p))
        );
      } else {
        setPromos((prev) => [data.promotion!, ...prev]);
      }
      setOpen(false);
      toast({
        title: editing ? "Promotion updated" : "Promotion created",
        tone: "success",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: PromotionDTO) => {
    if (!window.confirm(`Delete promo code ${p.code}?`)) return;
    await fetch(`/api/admin/promotions/${p.id}`, { method: "DELETE" });
    setPromos((prev) => prev.filter((item) => item.id !== p.id));
    toast({ title: "Promotion deleted", tone: "info" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Promotional Offers
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Create server-validated discount codes and optional top announcement
            banners.
          </p>
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4" />
          New Promotion
        </Button>
      </div>

      <div className="enterprise-card overflow-hidden">
        {promos.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#516275]">
            No promotional offers created yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Offer</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Window</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promos.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-bold text-[#0078D4]">
                      {p.code}
                    </p>
                    <p className="text-xs text-[#516275]">{p.name}</p>
                  </TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">
                    {p.discountType === "PERCENTAGE"
                      ? `${p.discountValue}% off`
                      : `${formatKobo(p.discountValue, "USD")} off`}
                    {p.showInBanner ? (
                      <Badge variant="info" className="ml-2 text-[10px]">
                        Banner
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums">
                    {p.redemptionCount}
                    {p.maxRedemptions !== null ? ` / ${p.maxRedemptions}` : ""}
                  </TableCell>
                  <TableCell className="text-xs text-[#516275] whitespace-nowrap">
                    {p.startsAt || p.endsAt
                      ? `${formatDate(p.startsAt)} → ${formatDate(p.endsAt)}`
                      : "Always valid"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.isActive ? "success" : "neutral"}>
                      {p.isActive ? "Active" : "Paused"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(p)}>
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(p)}
                        className="text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${editing.code}` : "Create Promotional Offer"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Promo Code *</Label>
                <Input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="ANNUAL10"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label>Campaign Name *</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Annual Team Offer"
                />
              </div>
              <div className="space-y-1">
                <Label>Discount Type</Label>
                <Select
                  value={discountType}
                  onValueChange={(v) =>
                    setDiscountType(v as "PERCENTAGE" | "FIXED_KOBO")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                    <SelectItem value="FIXED_KOBO">Fixed Amount (USD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>
                  {discountType === "PERCENTAGE"
                    ? "Percent (1–100) *"
                    : "Amount (USD) *"}
                </Label>
                <Input
                  required
                  inputMode="decimal"
                  value={discountValueInput}
                  onChange={(e) => setDiscountValueInput(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Min Order (USD)</Label>
                <Input
                  inputMode="decimal"
                  value={minOrderNgn}
                  onChange={(e) => setMinOrderNgn(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1">
                <Label>Max Redemptions</Label>
                <Input
                  type="number"
                  min={1}
                  value={maxRedemptions}
                  onChange={(e) => setMaxRedemptions(e.target.value)}
                  placeholder="Unlimited"
                />
              </div>
              <div className="space-y-1">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] cursor-pointer">
                <Switch
                  checked={showInBanner}
                  onCheckedChange={setShowInBanner}
                />
                Display storefront announcement banner
              </label>
              {showInBanner ? (
                <div className="space-y-2">
                  <Input
                    value={bannerText}
                    onChange={(e) => setBannerText(e.target.value)}
                    placeholder="Banner text (e.g. Limited-time offer on annual plans)"
                    className="h-9 bg-white text-xs"
                  />
                  <Input
                    value={bannerLink}
                    onChange={(e) => setBannerLink(e.target.value)}
                    placeholder="/microsoft-365"
                    className="h-9 bg-white text-xs"
                  />
                </div>
              ) : null}
            </div>

            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <Switch checked={isActive} onCheckedChange={setIsActive} />
              Active
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Promotion"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
