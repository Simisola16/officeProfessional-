"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078D4] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#0078D4] text-white shadow-xs hover:bg-[#106EBE] active:bg-[#005A9E]",
        navy: "bg-[#0B1F3A] text-white shadow-xs hover:bg-[#132B4C] active:bg-[#08172B]",
        outline:
          "border border-[#CBD6E2] bg-white text-[#0B1F3A] hover:bg-[#F1F5FA] hover:border-[#9EB4CC]",
        secondary:
          "bg-[#EFF6FC] text-[#005A9E] border border-[#C7E0F4] hover:bg-[#E1EFFA]",
        ghost: "text-[#263445] hover:bg-[#EDF2F7] hover:text-[#0B1F3A]",
        destructive:
          "bg-[#B91C1C] text-white shadow-xs hover:bg-[#991B1B]",
        link: "text-[#0078D4] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6 text-[15px]",
        xl: "h-12 px-7 text-[15px]",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
