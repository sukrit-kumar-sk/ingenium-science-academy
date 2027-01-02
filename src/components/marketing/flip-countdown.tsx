"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export interface FlipCountdownProps {
  /** ISO-8601 timestamp target (e.g. camp start or registration milestone). */
  targetIso: string;
  /** Short descriptive caption shown beside/below the countdown. */
  label?: string;
  /** Message displayed once the countdown reaches zero. */
  completedLabel?: string;
  className?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

function computeRemaining(targetMs: number, nowMs: number): TimeRemaining {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isComplete: false };
}

function pad(value: number, minDigits = 2): string {
  return String(value).padStart(minDigits, "0");
}

interface FlipUnitProps {
  value: string;
  unit: string;
  reducedMotion: boolean;
}

function FlipUnit({ value, unit, reducedMotion }: FlipUnitProps) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex h-[64px] min-w-[74px] items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-space-900/90 px-3.5 shadow-glow-sm backdrop-blur-md sm:h-[74px] sm:min-w-[84px] sm:rounded-2xl sm:px-4">
        {/* Subtle upper glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.06] to-transparent"
        />

        {/* Airport-board split crease + micro gold rivets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-1/2 bg-space-950/90"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1 z-20 h-2 w-0.5 -translate-y-1/2 rounded-full bg-gold-500/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-1 z-20 h-2 w-0.5 -translate-y-1/2 rounded-full bg-gold-500/60"
        />

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={
              reducedMotion ? false : { opacity: 0, rotateX: -70, y: -6 }
            }
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, rotateX: 70, y: 6 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }
            }
            className="type-num relative z-10 inline-block text-[26px] text-ink-50 sm:text-[32px]"
            style={{ transformOrigin: "50% 50%" }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="font-sans text-[11px] font-semibold tracking-[0.14em] text-ink-300 uppercase">
        {unit}
      </span>
    </div>
  );
}

/**
 * Airport-board flip countdown (DESIGN.md §7 & §9.1):
 * Displays days · hrs · min · sec in Space Grotesk tabular figures.
 * Hydrates cleanly on client mount with zero SSR mismatch and honors reduced motion.
 */
export function FlipCountdown({
  targetIso,
  label = "to launch",
  completedLabel = "Mission is live!",
  className,
}: FlipCountdownProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);
  const [remaining, setRemaining] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    const targetMs = Date.parse(targetIso);
    if (Number.isNaN(targetMs)) return;

    const update = () => {
      setRemaining(computeRemaining(targetMs, Date.now()));
    };

    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  if (remaining?.isComplete) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 rounded-2xl border border-gold-500/35 bg-gold-500/12 px-5 py-3 text-sm font-semibold text-gold-400",
          className
        )}
      >
        <span
          aria-hidden="true"
          className="size-2.5 rounded-full bg-gold-500 shadow-[0_0_10px_rgba(245,185,53,0.9)]"
        />
        <span>{completedLabel}</span>
      </div>
    );
  }

  const daysStr = remaining ? String(remaining.days) : "--";
  const hoursStr = remaining ? pad(remaining.hours) : "--";
  const minsStr = remaining ? pad(remaining.minutes) : "--";
  const secsStr = remaining ? pad(remaining.seconds) : "--";

  return (
    <div
      className={cn("flex flex-col gap-3", className)}
      aria-label={
        remaining
          ? `${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, and ${remaining.seconds} seconds ${label}`
          : `Countdown ${label}`
      }
    >
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <FlipUnit value={daysStr} unit="days" reducedMotion={reducedMotion} />
        <FlipUnit value={hoursStr} unit="hrs" reducedMotion={reducedMotion} />
        <FlipUnit value={minsStr} unit="min" reducedMotion={reducedMotion} />
        <FlipUnit value={secsStr} unit="sec" reducedMotion={reducedMotion} />
      </div>

      {label && (
        <p className="text-xs font-medium tracking-[0.1em] text-cyan-400 uppercase">
          {label}
        </p>
      )}
    </div>
  );
}
