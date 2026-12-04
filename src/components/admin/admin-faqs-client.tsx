"use client";

import * as React from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import type { FaqDTO } from "@/lib/serializers";
import { FAQ_CATEGORY_LABELS } from "@/lib/status-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { useToast } from "@/components/providers/toast-provider";

export function AdminFaqsClient({ initialFaqs }: { initialFaqs: FaqDTO[] }) {
  const { toast } = useToast();
  const [faqs, setFaqs] = React.useState(initialFaqs);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<FaqDTO | null>(null);

  const [category, setCategory] = React.useState("GENERAL");
  const [question, setQuestion] = React.useState("");
  const [answer, setAnswer] = React.useState("");
  const [showOnHomepage, setShowOnHomepage] = React.useState(false);
  const [sortOrder, setSortOrder] = React.useState("10");
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const openNew = () => {
    setEditing(null);
    setCategory("GENERAL");
    setQuestion("");
    setAnswer("");
    setShowOnHomepage(false);
    setSortOrder(String(faqs.length + 1));
    setIsActive(true);
    setOpen(true);
  };

  const openEdit = (f: FaqDTO) => {
    setEditing(f);
    setCategory(f.category);
    setQuestion(f.question);
    setAnswer(f.answer);
    setShowOnHomepage(f.showOnHomepage);
    setSortOrder(String(f.sortOrder));
    setIsActive(f.isActive);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/faqs/${editing.id}` : "/api/admin/faqs";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          question,
          answer,
          showOnHomepage,
          sortOrder: parseInt(sortOrder, 10) || 0,
          isActive,
        }),
      });
      const data = (await res.json()) as { faq?: FaqDTO; error?: string };
      if (!res.ok || !data.faq) {
        toast({ title: "Save failed", description: data.error, tone: "error" });
        return;
      }
      if (editing) {
        setFaqs((prev) =>
          prev.map((f) => (f.id === editing.id ? data.faq! : f))
        );
      } else {
        setFaqs((prev) => [...prev, data.faq!]);
      }
      setOpen(false);
      toast({ title: editing ? "FAQ updated" : "FAQ created", tone: "success" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (f: FaqDTO) => {
    if (!window.confirm("Delete this FAQ item?")) return;
    await fetch(`/api/admin/faqs/${f.id}`, { method: "DELETE" });
    setFaqs((prev) => prev.filter((item) => item.id !== f.id));
    toast({ title: "FAQ deleted", tone: "info" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Website FAQs
          </h1>
          <p className="mt-1 text-sm text-[#516275]">
            Manage answers displayed on the Homepage and the Support Center.
          </p>
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add FAQ
        </Button>
      </div>

      <div className="space-y-3">
        {faqs.map((f) => (
          <div
            key={f.id}
            className="enterprise-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">
                  {FAQ_CATEGORY_LABELS[f.category] || f.category}
                </Badge>
                {f.showOnHomepage ? (
                  <Badge variant="default">Homepage</Badge>
                ) : null}
                {!f.isActive ? <Badge variant="warning">Hidden</Badge> : null}
                <span className="font-mono text-[11px] text-[#516275]">
                  #{f.sortOrder}
                </span>
              </div>
              <h2 className="font-display text-sm font-bold text-[#0B1F3A]">
                {f.question}
              </h2>
              <p className="text-xs leading-relaxed text-[#516275]">
                {f.answer}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button variant="ghost" size="icon-sm" onClick={() => openEdit(f)}>
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => handleDelete(f)}
                className="text-[#B91C1C] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit FAQ" : "Add Website FAQ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(FAQ_CATEGORY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Question *</Label>
              <Input
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Answer *</Label>
              <Textarea
                required
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Switch
                  checked={showOnHomepage}
                  onCheckedChange={setShowOnHomepage}
                />
                Show on Homepage
              </label>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Switch checked={isActive} onCheckedChange={setIsActive} />
                Active
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save FAQ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
