"use client";

import * as React from "react";
import { Search } from "lucide-react";
import type { FaqDTO } from "@/lib/serializers";
import { FAQ_CATEGORY_LABELS } from "@/lib/status-labels";
import { Input } from "@/components/ui/input";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { cn } from "@/lib/utils";

export function FaqLibrary({ faqs }: { faqs: FaqDTO[] }) {
  const [category, setCategory] = React.useState("ALL");
  const [query, setQuery] = React.useState("");

  const categories = ["ALL", "GENERAL", "LICENSING", "BILLING", "DEPLOYMENT", "SUPPORT"];

  const filtered = faqs.filter((f) => {
    if (category !== "ALL" && f.category !== category) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                category === cat
                  ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                  : "border-[#DCE4EE] bg-white text-[#516275] hover:border-[#9EB4CC] hover:text-[#0B1F3A]"
              )}
            >
              {cat === "ALL" ? "All Topics" : FAQ_CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7C90]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="enterprise-card p-8 text-center text-sm text-[#516275]">
          No FAQ entries matched your search. Use the support form above to ask
          our team directly.
        </div>
      ) : (
        <FaqAccordion items={filtered} />
      )}
    </div>
  );
}
