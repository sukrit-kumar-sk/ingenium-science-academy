"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  valueLabel?: string;
  sublabel?: string;
  className?: string;
}

/**
 * XP / completion progress ring per DESIGN.md §7 #8:
 * animates from 0 to current value with a cyan -> gold gradient stroke,
 * honoring prefers-reduced-motion.
 */
export function ProgressRing({
  value,
  max = 100,
  size = 128,
  strokeWidth = 10,
  label = "Progress",
  valueLabel,
  sublabel,
  className,
}: ProgressRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const gradientId = React.useId();

  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const percent = Math.round(ratio * 100);

  const center = size / 2;
  const radius = center - strokeWidth / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - ratio);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-slot="progress-ring"
      className={cn(
        "relative inline-flex items-center justify-center select-none",
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38D6F5" />
            <stop offset="65%" stopColor="#F5B935" />
            <stop offset="100%" stopColor="#FFCB5C" />
          </linearGradient>
        </defs>

        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(38, 53, 122, 0.55)"
          strokeWidth={strokeWidth}
        />

        {/* Animated cyan -> gold gradient progress arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            prefersReducedMotion
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: targetOffset }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 120, damping: 20 }
          }
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        <span className="type-num text-xl text-ink-50 sm:text-2xl">
          {valueLabel ?? `${percent}%`}
        </span>
        {sublabel && (
          <span className="mt-1 text-xs font-medium text-cyan-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
