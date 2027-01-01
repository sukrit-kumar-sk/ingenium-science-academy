import * as React from "react";
import { cn } from "@/lib/utils";

export interface AtomSpinnerProps extends React.SVGProps<SVGSVGElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  label?: string;
  decorative?: boolean;
}

const sizeMap: Record<NonNullable<AtomSpinnerProps["size"]>, string> = {
  xs: "size-4",
  sm: "size-5",
  md: "size-7",
  lg: "size-11",
  xl: "size-16",
};

/**
 * Brand atom spinner matching DESIGN.md §2 (3 gold elliptical orbits,
 * 3 cyan electrons, glowing gold/white nucleus). Static under reduced motion.
 */
export function AtomSpinner({
  size = "md",
  label = "Loading",
  decorative = false,
  className,
  ...props
}: AtomSpinnerProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        "shrink-0 motion-safe:animate-[atom-spin_4s_linear_infinite]",
        sizeMap[size],
        className
      )}
      {...props}
    >
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <ellipse
          cx="24"
          cy="24"
          rx="19"
          ry="7.5"
          className="text-gold-500/90"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="19"
          ry="7.5"
          transform="rotate(60 24 24)"
          className="text-gold-500/85"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="19"
          ry="7.5"
          transform="rotate(120 24 24)"
          className="text-gold-500/85"
        />
      </g>
      {/* Cyan electrons */}
      <circle cx="43" cy="24" r="2.6" fill="#38D6F5" />
      <circle cx="14.5" cy="7.5" r="2.6" fill="#38D6F5" />
      <circle cx="14.5" cy="40.5" r="2.6" fill="#38D6F5" />
      {/* Glowing gold/white nucleus */}
      <circle cx="24" cy="24" r="5.5" fill="#F5B935" />
      <circle cx="24" cy="24" r="2.7" fill="#F4F6FF" />
    </svg>
  );
}
