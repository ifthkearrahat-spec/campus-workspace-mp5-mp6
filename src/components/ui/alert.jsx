import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("relative w-full rounded-lg border p-4 text-sm", {
  variants: {
    variant: {
      default: "bg-card text-foreground border-border",
      destructive: "border-destructive/50 bg-destructive/10 text-destructive",
      success: "border-emerald-500/40 bg-emerald-50 text-emerald-900",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const Alert = React.forwardRef(function Alert({ className, variant, ...props }, ref) {
  return (
    <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
  );
});

export const AlertTitle = React.forwardRef(function AlertTitle({ className, ...props }, ref) {
  return <h5 ref={ref} className={cn("mb-1 font-medium leading-none", className)} {...props} />;
});

export const AlertDescription = React.forwardRef(function AlertDescription(
  { className, ...props },
  ref
) {
  return <div ref={ref} className={cn("text-sm leading-relaxed", className)} {...props} />;
});
