"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnnouncementBannerProps {
  /** Announcement text or rich inline message. */
  message: ReactNode;
  /** Optional short badge label before the message. */
  label?: string;
  /** Optional call-to-action link. */
  action?: {
    label: string;
    href: string;
  };
  /** Allow the user to dismiss the banner (default: true). */
  dismissible?: boolean;
  /** Optional callback invoked when dismissed. */
  onDismiss?: () => void;
  className?: string;
}

/**
 * Full-width dismissible announcement banner (DESIGN.md §8):
 * Gold left border, megaphone icon, optional action link, and accessible dismiss button.
 */
export function AnnouncementBanner({
  message,
  label,
  action,
  dismissible = true,
  onDismiss,
  className,
}: AnnouncementBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative w-full border-y border-l-4 border-white/10 border-l-gold-500 bg-space-800/85 text-ink-50 backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400"
          >
            <Megaphone className="size-4" strokeWidth={1.75} />
          </span>

          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 text-sm leading-snug sm:text-[15px]">
            {label && (
              <span className="font-heading text-xs font-semibold tracking-[0.08em] text-gold-400 uppercase">
                {label}
              </span>
            )}
            <span className="text-ink-50">{message}</span>
            {action && (
              <Link
                href={action.href}
                className="inline-flex items-center gap-1 font-medium text-cyan-400 underline-offset-4 transition-colors duration-150 hover:text-ink-50 hover:underline focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <span>{action.label}</span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss announcement"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-ink-300 transition-colors duration-150 hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
