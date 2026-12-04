"use client";

import * as React from "react";
import Link from "next/link";
import { Tag, X } from "lucide-react";
import type { PromotionDTO } from "@/lib/serializers";

export function PromoBanner({ promotion }: { promotion: PromotionDTO | null }) {
  const [dismissed, setDismissed] = React.useState(false);

  if (!promotion || dismissed) return null;

  const text =
    promotion.bannerText ||
    `${promotion.name} — Use code ${promotion.code} at checkout`;

  return (
    <div className="bg-[#0B1F3A] text-white border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
          <Tag className="h-3.5 w-3.5 shrink-0 text-[#60B4F7]" />
          <span className="truncate font-medium">
            {text}{" "}
            <span className="ml-1 inline-flex rounded bg-white/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-[#CBE6FA]">
              {promotion.code}
            </span>
          </span>
          {promotion.bannerLink ? (
            <Link
              href={promotion.bannerLink}
              className="shrink-0 font-semibold text-[#60B4F7] underline-offset-2 hover:underline"
            >
              View plans
            </Link>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss promotion notice"
          className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
