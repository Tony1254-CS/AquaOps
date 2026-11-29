import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { accentColor?: "cyan" | "emerald" | "amber" | "red" | "ai" | "none" }
>(({ className, accentColor = "none", ...props }, ref) => {
  const accentBorder = {
    none: "border-[#E1EAE6]",
    cyan: "border-[#E1EAE6] border-t-3 border-t-[#38AFA0]",
    emerald: "border-[#E1EAE6] border-t-3 border-t-[#27845F]",
    amber: "border-[#E1EAE6] border-t-3 border-t-[#D69A36]",
    red: "border-[#E1EAE6] border-t-3 border-t-[#D45F5F]",
    ai: "border-[#E1EAE6] border-t-3 border-t-[#438BB5]",
  };

  return (
    <div
      ref={ref}
      className={cn(
        "rounded-xl bg-[#FFFFFF] text-[#263B38] shadow-xs transition-all duration-150 border",
        accentBorder[accentColor],
        className
      )}
      {...props}
    />
  );
});
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-5", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-sm font-semibold tracking-tight text-[#263B38] flex items-center gap-2",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs text-[#71847E] font-normal leading-relaxed", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-5 pt-0 text-xs text-[#71847E] border-t border-[#E1EAE6] mt-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
