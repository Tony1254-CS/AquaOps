import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--workspace-accent)]/40 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--workspace-ink)] hover:bg-[#1f635c] text-white font-semibold shadow-xs active:translate-y-px rounded-lg",
        secondary:
          "bg-[var(--workspace-surface)] hover:bg-[var(--workspace-canvas)] text-[var(--workspace-text)] border border-[var(--workspace-border)] hover:border-[var(--workspace-tint)] shadow-xs rounded-lg",
        outline:
          "bg-transparent hover:bg-[var(--workspace-soft)] text-[var(--workspace-ink)] border border-[var(--workspace-accent)]/60 hover:border-[var(--workspace-accent)] rounded-lg font-medium",
        destructive:
          "bg-[var(--workspace-danger)] hover:bg-[#c04e4e] text-white shadow-xs active:translate-y-px rounded-lg font-medium",
        warning:
          "bg-[var(--workspace-warning)] hover:bg-[#c0862b] text-white shadow-xs active:translate-y-px rounded-lg font-medium",
        ghost:
          "bg-transparent hover:bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] hover:text-[var(--workspace-text)] rounded-lg",
        ai:
          "bg-[var(--workspace-soft)] hover:bg-[#d6eae3] text-[var(--workspace-ink)] border border-[var(--workspace-tint)] font-semibold rounded-lg",
      },
      size: {
        xs: "h-8 px-3 text-[12px] rounded-md",
        sm: "h-9 px-3.5 text-sm rounded-md",
        md: "h-10 px-4 text-sm rounded-md",
        lg: "h-11 px-6 text-sm rounded-lg",
        icon: "h-9 w-9 rounded-md p-0",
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
