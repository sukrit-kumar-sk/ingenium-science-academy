"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CAMP_TIMEZONE,
  formatEasternTimeRange,
  formatViewerLocalTimeRange,
  isSameTimezoneOffset,
} from "./camp-time";

export interface SessionTimeRangeProps {
  startsAt: string;
  endsAt: string;
  campTimeZone?: string;
  showIcon?: boolean;
  className?: string;
  localClassName?: string;
}

const emptySubscribe = () => () => {};

function getClientTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

function getServerTimeZone(): string | null {
  return null;
}

/**
 * Renders a session time in US Eastern on SSR (preventing hydration mismatch)
 * and appends the viewer's local time on the client whenever their timezone
 * offset differs from Eastern Time (PLAN.md §2 #16, DESIGN.md §10).
 */
export function SessionTimeRange({
  startsAt,
  endsAt,
  campTimeZone = CAMP_TIMEZONE,
  showIcon = false,
  className,
  localClassName,
}: SessionTimeRangeProps) {
  const easternLabel = formatEasternTimeRange(startsAt, endsAt, campTimeZone);
  const viewerZone = React.useSyncExternalStore(
    emptySubscribe,
    getClientTimeZone,
    getServerTimeZone
  );

  const localLabel =
    viewerZone && !isSameTimezoneOffset(startsAt, viewerZone, campTimeZone)
      ? formatViewerLocalTimeRange(startsAt, endsAt, viewerZone) || null
      : null;

  return (
    <span
      className={cn("inline-flex flex-wrap items-center gap-1.5", className)}
    >
      {showIcon && (
        <Clock className="size-4 shrink-0 text-cyan-400" aria-hidden="true" />
      )}
      <span>{easternLabel}</span>
      {localLabel && (
        <span className={cn("text-ink-300", localClassName)}>
          ({localLabel})
        </span>
      )}
    </span>
  );
}
