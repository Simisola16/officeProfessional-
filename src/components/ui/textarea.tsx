import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-md border border-[#CBD6E2] bg-white px-3 py-2 text-sm text-[#0B1F3A] placeholder:text-[#6B7C90] transition-colors focus-visible:border-[#0078D4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078D4]/20 disabled:cursor-not-allowed disabled:bg-[#F3F6FA] disabled:opacity-60",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
