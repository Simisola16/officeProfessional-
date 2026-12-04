import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#C7E0F4] bg-[#EFF6FC] text-[#005A9E]",
        navy: "border-[#0B1F3A] bg-[#0B1F3A] text-white",
        neutral: "border-[#DCE4EE] bg-[#F1F5FA] text-[#3B4C5E]",
        info: "border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1]",
        success: "border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]",
        warning: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
        danger: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
        outline: "border-[#CBD6E2] bg-white text-[#263445]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
