"use client";

import * as React from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import type { CategoryDTO } from "@/lib/serializers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/providers/toast-provider";

function slugifyLocal(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryDTO[];
}) {
  const { toast } = useToast();
  const [categories, setCategories] = React.useState(initialCategories);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryDTO | null>(null);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("0");
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setOpen(true);
  };

  const openEdit = (cat: CategoryDTO) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description: description.trim() || null,
          sortOrder: parseInt(sortOrder, 10) || 0,
          isActive,
        }),
      });
      const data = (await res.json()) as { category?: CategoryDTO; error?: string };
      if (!res.ok || !data.category) {
        toast({ title: "Save failed", description: data.error, tone: "error" });
        return;
      }
      if (editing) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editing.id ? data.category! : c))
        );
      } else {
        setCategories((prev) => [...prev, data.category!]);
      }
      setOpen(false);
      toast({ title: editing ? "Category updated" : "Category created", tone: "success" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({ title: "Cannot delete", description: data.error, tone: "error" });
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    toast({ title: "Category deleted", tone: "info" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Product Categories
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Organize Microsoft 365 plans across storefront catalogue tabs.
          </p>
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="enterprise-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell>
                  <p className="font-semibold text-[#0B1F3A]">{cat.name}</p>
                  {cat.description ? (
                    <p className="mt-0.5 max-w-md truncate text-xs text-[#516275]">
                      {cat.description}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell className="font-mono text-xs text-[#516275]">
                  {cat.slug}
                </TableCell>
                <TableCell className="tabular-nums text-xs font-semibold">
                  {cat.productCount ?? 0}
                </TableCell>
                <TableCell className="tabular-nums text-xs">
                  {cat.sortOrder}
                </TableCell>
                <TableCell>
                  <Badge variant={cat.isActive ? "success" : "neutral"}>
                    {cat.isActive ? "Active" : "Hidden"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => openEdit(cat)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(cat)}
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
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name *</Label>
              <Input
                id="cat-name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) setSlug(slugifyLocal(e.target.value));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">URL Slug *</Label>
              <Input
                id="cat-slug"
                required
                value={slug}
                onChange={(e) => setSlug(slugifyLocal(e.target.value))}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="w-28 space-y-1.5">
                <Label htmlFor="cat-sort">Sort Order</Label>
                <Input
                  id="cat-sort"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 pt-5 text-sm font-medium cursor-pointer">
                <Switch checked={isActive} onCheckedChange={setIsActive} />
                Active
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
