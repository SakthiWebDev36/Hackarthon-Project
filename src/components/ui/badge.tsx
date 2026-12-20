import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Minimal editorial micro-label replacing rounded pill badges
 * for a cleaner, human-crafted aerospace aesthetic.
 */
const badgeVariants = cva(
  "font-data inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
  {
    variants: {
      variant: {
        cyan: "text-[oklch(0.82_0.14_215)]",
        violet: "text-[oklch(0.78_0.16_295)]",
        amber: "text-[oklch(0.84_0.14_75)]",
        neutral: "text-[oklch(0.72_0.025_255)]",
      },
    },
    defaultVariants: {
      variant: "cyan",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
