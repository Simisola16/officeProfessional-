import { cn } from "@/lib/utils";

function MicrosoftMark({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <rect x="2" y="2" width="9" height="9" fill="#F25022" />
      <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
      <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
      <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

/**
 * Office Professionals brand emblem with optional Microsoft Partner lockup.
 */
export function BrandLogo({
  companyName,
  inverted = false,
  compact = false,
  showMicrosoftPartner = false,
  className,
}: {
  companyName: string;
  inverted?: boolean;
  compact?: boolean;
  showMicrosoftPartner?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center",
        compact ? "gap-1.5" : "gap-2.5",
        className
      )}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn("shrink-0", compact ? "h-6 w-6" : "h-8 w-8")}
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
            "font-display font-bold tracking-tight whitespace-nowrap",
            compact ? "text-[12.5px]" : "text-[15px]",
            inverted ? "text-white" : "text-[#0B1F3A]"
          )}
        >
          {companyName}
        </span>
        {!compact ? (
          <span
            className={cn(
              "mt-0.5 text-[10px] font-medium uppercase tracking-[0.11em] whitespace-nowrap",
              inverted ? "text-slate-300" : "text-[#516275]"
            )}
          >
            Microsoft 365 Partner
          </span>
        ) : null}
      </span>

      {showMicrosoftPartner ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 w-px",
              compact ? "mx-0.5 h-4" : "mx-0.5 h-6",
              inverted ? "bg-white/20" : "bg-[#CBD5E1]"
            )}
          />
          <span
            className={cn(
              "inline-flex items-center shrink-0",
              compact ? "gap-1" : "gap-1.5"
            )}
          >
            <MicrosoftMark className={compact ? "h-3.5 w-3.5" : "h-5 w-5"} />
            {!compact ? (
              <span className="flex flex-col leading-none">
                <span
                  className={cn(
                    "font-display text-[12px] font-semibold tracking-tight whitespace-nowrap",
                    inverted ? "text-white" : "text-[#0B1F3A]"
                  )}
                >
                  Microsoft
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.09em] whitespace-nowrap",
                    inverted ? "text-[#7DD3FC]" : "text-[#0078D4]"
                  )}
                >
                  Official Partner
                </span>
              </span>
            ) : (
              <span
                className={cn(
                  "text-[11px] font-semibold tracking-tight whitespace-nowrap",
                  inverted ? "text-slate-200" : "text-[#263445]"
                )}
              >
                Microsoft
              </span>
            )}
          </span>
        </>
      ) : null}
    </span>
  );
}
