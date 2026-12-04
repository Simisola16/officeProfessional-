import Link from "next/link";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function TrademarkDisclaimer({
  text,
  compact = false,
  className,
}: {
  text: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-[#DCE4EE] bg-[#F7F9FC] text-[#516275]",
        compact ? "px-3.5 py-2.5 text-xs" : "p-4 text-xs leading-relaxed",
        className
      )}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0078D4]" />
      <p>
        {text}{" "}
        <Link
          href="/legal/disclaimer"
          className="font-medium text-[#0078D4] hover:underline"
        >
          Read full disclaimer
        </Link>
        .
      </p>
    </div>
  );
}
