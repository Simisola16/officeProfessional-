import { cn } from "@/lib/utils";

/**
 * Original Office Professionals geometric brand emblem.
 * Intentionally distinct from Microsoft's trademarked corporate logo.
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
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-8 w-8 shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="7"
          fill={inverted ? "#0078D4" : "#0B1F3A"}
        />
        <rect
          x="7.5"
          y="9.5"
          width="8.5"
          height="13"
          rx="4.25"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <path
          d="M19.5 22.5V9.5H22.2C24.02 9.5 25.5 10.98 25.5 12.8C25.5 14.62 24.02 16.1 22.2 16.1H19.5"
          stroke={inverted ? "#CBE6FA" : "#38BDF8"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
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
