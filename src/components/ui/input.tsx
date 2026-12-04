import * as React from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {icon && (
          <div className="absolute left-3 text-[var(--workspace-muted)] pointer-events-none flex items-center">
            {icon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-9 w-full rounded-md border border-[var(--workspace-border)] bg-[var(--workspace-surface)] px-3 py-1.5 text-sm text-[var(--workspace-text)] placeholder:text-[var(--workspace-muted)]/70 font-sans shadow-sm transition-all duration-150 focus:border-[var(--workspace-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--workspace-accent)]/40 disabled:cursor-not-allowed disabled:opacity-50",
            icon && "pl-9",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
Input.displayName = "Input";

export function SearchInput({
  placeholder = "Search telemetry, sensors, incidents...",
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      type="search"
      icon={<Search className="h-3.5 w-3.5 text-[var(--workspace-muted)]" />}
      placeholder={placeholder}
      className={className}
      {...props}
    />
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          "flex h-9 w-full rounded-md border border-[var(--workspace-border)] bg-[var(--workspace-surface)] px-3 py-1.5 text-sm text-[var(--workspace-text)] font-sans shadow-sm transition-all focus:border-[var(--workspace-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--workspace-accent)]/40 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";

export { Input };
