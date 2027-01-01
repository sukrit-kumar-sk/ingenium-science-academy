"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type SimulateOption =
  "before" | "live" | "between" | "weekend" | "after";

const SIMULATE_PRESETS: readonly {
  key: SimulateOption;
  label: string;
}[] = [
  { key: "before", label: "Before Camp" },
  { key: "live", label: "LIVE NOW" },
  { key: "between", label: "Between Sessions" },
  { key: "weekend", label: "Weekend" },
  { key: "after", label: "After Camp" },
] as const;

export interface TimeTravelBarProps {
  /** Currently active simulation preset (e.g. "live", "before"). */
  activeSimulate: string | null;
  /** Base route path (default: "/student"). */
  basePath?: string;
  className?: string;
}

/**
 * Preview-only Time-Travel Bar (TASKS.md J10):
 * Lets owners and QA inspect every student dashboard camp state in one click.
 * Strictly rendered only when `isPreview` is true!
 */
export function TimeTravelBar({
  activeSimulate,
  basePath = "/student",
  className,
}: TimeTravelBarProps) {
  const current = activeSimulate ?? "live";

  return (
    <div
      role="region"
      aria-label="Preview camp state switcher"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-space-900/80 px-4 py-3 backdrop-blur-md",
        className
      )}
    >
      <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-cyan-400 uppercase">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        <span>Preview Time-Travel</span>
      </div>

      <nav
        aria-label="Simulate camp phase"
        className="flex flex-wrap items-center gap-1.5"
      >
        {SIMULATE_PRESETS.map((preset) => {
          const isActive = current === preset.key;
          return (
            <Link
              key={preset.key}
              href={`${basePath}?preview=1&simulate=${preset.key}`}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[36px] items-center rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                isActive
                  ? "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold"
                  : "border-white/10 bg-space-800/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
              )}
            >
              {preset.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
