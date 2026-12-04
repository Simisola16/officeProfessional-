"use client";

import * as React from "react";
import Link from "next/link";
import { Edit, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/lib/serializers";
import { formatKobo } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/providers/toast-provider";

export function AdminProductsClient({
  initialProducts,
  categories,
  canEdit,
}: {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  canEdit: boolean;
}) {
  const { toast } = useToast();
  const [products, setProducts] = React.useState(initialProducts);
  const [query, setQuery] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = products.filter((p) => {
    if (categoryId !== "all" && p.categoryId !== categoryId) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleToggleActive = async (product: ProductDTO) => {
    if (!canEdit) return;
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !product.isActive }),
      });
      const data = (await res.json()) as { product?: ProductDTO; error?: string };
      if (!res.ok || !data.product) {
        toast({ title: "Update failed", description: data.error, tone: "error" });
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product! : p))
      );
      toast({
        title: data.product.isActive ? "Product enabled" : "Product disabled",
        tone: "success",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: ProductDTO) => {
    if (!canEdit) return;
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        toast({ title: "Delete failed", description: d.error, tone: "error" });
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast({ title: "Product deleted", tone: "info" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Products &amp; Pricing
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Configure Microsoft 365 plans, descriptions, subscription terms, and
            live USD monthly/annual pricing.
          </p>
        </div>
        {canEdit ? (
          <Button asChild size="sm">
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          </Button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="enterprise-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C90]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, SKU, or slug..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryId("all")}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              categoryId === "all"
                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                : "border-[#DCE4EE] bg-white text-[#516275]"
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                categoryId === cat.id
                  ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                  : "border-[#DCE4EE] bg-white text-[#516275]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="enterprise-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Monthly</TableHead>
              <TableHead>Annual</TableHead>
              <TableHead>Pricing</TableHead>
              <TableHead>Enabled</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <p className="font-display text-sm font-bold text-[#0B1F3A]">
                    {p.name}
                  </p>
                  <p className="font-mono text-[11px] text-[#516275]">
                    {p.sku} · /{p.slug}
                  </p>
                </TableCell>
                <TableCell className="text-xs text-[#516275] whitespace-nowrap">
                  {p.category?.name || "—"}
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums whitespace-nowrap">
                  {p.monthlyPriceKobo !== null
                    ? formatKobo(p.monthlyPriceKobo, p.currency)
                    : "—"}
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums whitespace-nowrap">
                  {p.annualPriceKobo !== null
                    ? formatKobo(p.annualPriceKobo, p.currency)
                    : "—"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      p.pricingStatus === "CONFIGURED" ? "success" : "warning"
                    }
                  >
                    {p.pricingStatus === "CONFIGURED"
                      ? "Published"
                      : "Quote only"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={p.isActive}
                    disabled={!canEdit || busyId === p.id}
                    onCheckedChange={() => handleToggleActive(p)}
                    aria-label={`Toggle ${p.name} availability`}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" asChild title="View on storefront">
                      <Link href={`/microsoft-365/${p.slug}`} target="_blank">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    {canEdit ? (
                      <>
                        <Button variant="ghost" size="icon-sm" asChild title="Edit product">
                          <Link href={`/admin/products/${p.id}`}>
                            <Edit className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={busyId === p.id}
                          onClick={() => handleDelete(p)}
                          title="Delete product"
                          className="text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
