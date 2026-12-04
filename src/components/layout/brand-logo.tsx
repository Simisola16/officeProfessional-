import { cn } from "@/lib/utils";

/**
 * Office Professionals brand emblem matching assets/icons/logo.svg.
 */
export function BrandLogo({
  companyName,
  inverted = false,
  compact = false,
  className,
}: {
  companyName: string;
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-8 w-8 shrink-0"
      >
        <rect x="4" y="4" width="18" height="18" rx="4" fill="#0067B8" />
        <rect x="26" y="4" width="18" height="18" rx="4" fill="#2B88D8" />
        <rect x="4" y="26" width="18" height="18" rx="4" fill="#50E6FF" />
        <rect
          x="26"
          y="26"
          width="18"
          height="18"
          rx="4"
          fill={inverted ? "#106EBE" : "#004E8C"}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[15px] font-bold tracking-tight",
            inverted ? "text-white" : "text-[#0B1F3A]"
          )}
        >
          {companyName}
        </span>
        {!compact ? (
          <span
            className={cn(
              "mt-0.5 text-[10px] font-medium uppercase tracking-[0.11em]",
              inverted ? "text-slate-300" : "text-[#516275]"
            )}
          >
            Cloud Licensing
          </span>
        ) : null}
      </span>
    </span>
  );
}
