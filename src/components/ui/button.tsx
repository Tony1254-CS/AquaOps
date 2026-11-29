import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38AFA0]/40 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#174F49] hover:bg-[#1f635c] text-white font-semibold shadow-xs active:translate-y-px rounded-lg",
        secondary:
          "bg-[#FFFFFF] hover:bg-[#F6F9F8] text-[#263B38] border border-[#E1EAE6] hover:border-[#B9DED3] shadow-xs rounded-lg",
        outline:
          "bg-transparent hover:bg-[#EAF2EF] text-[#174F49] border border-[#38AFA0]/60 hover:border-[#38AFA0] rounded-lg font-medium",
        destructive:
          "bg-[#D45F5F] hover:bg-[#c04e4e] text-white shadow-xs active:translate-y-px rounded-lg font-medium",
        warning:
          "bg-[#D69A36] hover:bg-[#c0862b] text-white shadow-xs active:translate-y-px rounded-lg font-medium",
        ghost:
          "bg-transparent hover:bg-[#F6F9F8] text-[#71847E] hover:text-[#263B38] rounded-lg",
        ai:
          "bg-[#EAF2EF] hover:bg-[#d6eae3] text-[#174F49] border border-[#B9DED3] font-semibold rounded-lg",
      },
      size: {
        xs: "h-7 px-2.5 text-[11px] rounded-md",
        sm: "h-8 px-3 text-xs rounded-lg",
        md: "h-9 px-4 text-xs rounded-lg",
        lg: "h-11 px-6 text-sm rounded-lg",
        icon: "h-8 w-8 rounded-lg p-0",
        "icon-sm": "h-7 w-7 rounded-md p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
