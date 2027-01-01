import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap",
  {
    variants: {
      variant: {
        pending: "bg-warning/15 text-warning border border-warning/25",
        approved: "bg-success/15 text-success border border-success/25",
        waitlist: "bg-cyan-400/15 text-cyan-400 border border-cyan-400/25",
        rejected: "bg-danger/15 text-danger border border-danger/25",
        info: "bg-cyan-400/15 text-cyan-400 border border-cyan-400/25",
        gold: "bg-gold-500/15 text-gold-400 border border-gold-500/30",
        neutral: "bg-space-700/80 text-ink-300 border border-white/10",
        live: "bg-danger/20 text-danger border border-danger/40 uppercase tracking-wider",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

export interface StatusBadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusBadgeVariants> {
  dot?: boolean;
}

/**
 * Status pill per DESIGN.md §8 (Pending, Approved, Waitlist, Rejected, Info, Live).
 * Also exported as `Pill`.
 */
export function StatusBadge({
  variant,
  dot,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  const showDot = dot ?? variant === "live";

  return (
    <span
      data-slot="status-badge"
      className={cn(statusBadgeVariants({ variant }), className)}
      {...props}
    >
      {showDot && (
        <span className="relative flex size-2 shrink-0" aria-hidden="true">
          {variant === "live" && (
            <span className="absolute inline-flex h-full w-full rounded-full bg-current opacity-75 motion-safe:animate-ping" />
          )}
          <span className="relative inline-flex size-2 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

export { StatusBadge as Pill, statusBadgeVariants };

export interface SubjectPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  accentColor?: string;
  icon?: React.ReactNode;
}

export function SubjectPill({
  accentColor = "#38D6F5",
  icon,
  className,
  children,
  ...props
}: SubjectPillProps) {
  return (
    <span
      data-slot="subject-pill"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap",
        className
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
        borderColor: `color-mix(in srgb, ${accentColor} 35%, transparent)`,
        color: accentColor,
      }}
      {...props}
    >
      {icon}
      {children}
    </span>
  );
}
