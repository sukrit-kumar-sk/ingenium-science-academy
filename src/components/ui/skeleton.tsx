import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Shimmer loading placeholder in space-700 per DESIGN.md §8.
 * Static automatically under prefers-reduced-motion.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-xl", className)}
      {...props}
    />
  );
}
