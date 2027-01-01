import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  label?: string;
  valueLabel?: string;
  tone?: "gold" | "cyan" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
}

const toneFillMap: Record<NonNullable<ProgressBarProps["tone"]>, string> = {
  gold: "bg-gold-shine shadow-[0_0_12px_rgba(245,185,53,0.4)]",
  cyan: "bg-cyan-400 shadow-[0_0_12px_rgba(56,214,245,0.4)]",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

const sizeTrackMap: Record<NonNullable<ProgressBarProps["size"]>, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
};

export function ProgressBar({
  value,
  max = 100,
  label,
  valueLabel,
  tone = "gold",
  size = "md",
  className,
  ...props
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = (clamped / safeMax) * 100;

  return (
    <div
      data-slot="progress-bar"
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    >
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-2 text-sm">
          {label ? (
            <span className="font-medium text-ink-300">{label}</span>
          ) : (
            <span />
          )}
          {valueLabel && (
            <span className="type-num text-sm text-ink-50">{valueLabel}</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={cn(
          "w-full overflow-hidden rounded-full bg-space-900/90 ring-1 ring-white/[0.08]",
          sizeTrackMap[size]
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 ease-out",
            toneFillMap[tone]
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
