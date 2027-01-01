"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { StudentMissionDay } from "@/lib/student";
import { formatDayShort } from "@/lib/time";
import { cn } from "@/lib/utils";

export interface MissionMapProps {
  missions: StudentMissionDay[];
  className?: string;
}

const emptySubscribe = () => () => {};

/**
 * 10-dot Student Mission Map (DESIGN.md §9.7):
 * Week 1 Discover (Days 1–5) -> Week 2 Apply (Days 6–10).
 * Past days show emerald checkmarks, today glows cyan/gold, future days are muted.
 */
export function MissionMap({ missions, className }: MissionMapProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);

  const completedCount = missions.filter(
    (m) => m.status === "completed"
  ).length;

  return (
    <GlassCard className={cn("p-6", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="type-eyebrow">My Mission Map</p>
          <h2 className="type-h3 mt-1 text-ink-50">
            10 Days of Space-Age Discovery
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/35 bg-gold-500/12 px-3.5 py-1.5 text-sm font-semibold text-gold-400 tabular-nums">
          <Sparkles className="size-4" aria-hidden="true" />
          <span>{completedCount} of 10 completed</span>
        </span>
      </div>

      <ol
        aria-label="10-day camp mission progress"
        className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10"
      >
        {missions.map((day) => {
          const isCompleted = day.status === "completed";
          const isToday = day.status === "today";

          return (
            <li
              key={day.dayNumber}
              aria-current={isToday ? "step" : undefined}
              className={cn(
                "flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors",
                isToday
                  ? "border-cyan-400/60 bg-cyan-400/12 shadow-glow-cyan"
                  : isCompleted
                    ? "border-success/30 bg-success/8"
                    : "border-white/8 bg-space-900/55"
              )}
            >
              <span
                className={cn(
                  "relative flex size-10 items-center justify-center rounded-full border font-heading text-sm font-bold tabular-nums",
                  isCompleted && "border-success bg-success/20 text-success",
                  isToday &&
                    "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold",
                  !isCompleted &&
                    !isToday &&
                    "border-space-600 bg-space-800 text-ink-500"
                )}
              >
                {isToday && !reducedMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-gold-400/35"
                    style={{ animationDuration: "2.4s" }}
                  />
                )}
                {isCompleted ? (
                  <Check className="size-5 stroke-[2.75]" aria-hidden="true" />
                ) : (
                  <span>{day.dayNumber}</span>
                )}
              </span>

              <div className="w-full min-w-0">
                <p
                  className={cn(
                    "truncate text-xs font-semibold",
                    isToday
                      ? "text-gold-400"
                      : isCompleted
                        ? "text-ink-50"
                        : "text-ink-300"
                  )}
                >
                  {day.subjectTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {formatDayShort(day.date)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </GlassCard>
  );
}
