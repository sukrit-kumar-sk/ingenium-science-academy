"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { CalendarCheck, Check } from "lucide-react";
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
 * 10-day Attendance Tracker (`#attendance` on `/student`):
 * Shows attended days with emerald checkmarks, today glowing cyan/gold,
 * and upcoming sessions muted.
 */
export function MissionMap({ missions, className }: MissionMapProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);

  const attendedCount = missions.filter((m) => m.attended).length;

  return (
    <GlassCard id="attendance" className={cn("scroll-mt-24 p-6", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="type-eyebrow">My Attendance</p>
          <h2 className="type-h3 mt-1 text-ink-50">10 Live Camp Days</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/35 bg-success/12 px-3.5 py-1.5 text-sm font-semibold text-success tabular-nums">
          <CalendarCheck className="size-4" aria-hidden="true" />
          <span>
            {attendedCount} of {missions.length || 10} attended
          </span>
        </span>
      </div>

      <ol
        aria-label="10-day camp attendance tracker"
        className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10"
      >
        {missions.map((day) => {
          const isAttended = day.attended;
          const isToday = day.status === "today" && !isAttended;

          return (
            <li
              key={day.dayNumber}
              aria-current={isToday ? "step" : undefined}
              className={cn(
                "flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors",
                isToday
                  ? "border-cyan-400/60 bg-cyan-400/12 shadow-glow-cyan"
                  : isAttended
                    ? "border-success/30 bg-success/8"
                    : "border-white/8 bg-space-900/55"
              )}
            >
              <span
                className={cn(
                  "relative flex size-10 items-center justify-center rounded-full border font-heading text-sm font-bold tabular-nums",
                  isAttended && "border-success bg-success/20 text-success",
                  isToday &&
                    "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold",
                  !isAttended &&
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
                {isAttended ? (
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
                      : isAttended
                        ? "text-ink-50"
                        : "text-ink-300"
                  )}
                >
                  {day.subjectTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {isAttended
                    ? "Attended"
                    : isToday
                      ? "Today"
                      : formatDayShort(day.date)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </GlassCard>
  );
}
