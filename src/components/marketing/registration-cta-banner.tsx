"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Rocket, Sparkles } from "lucide-react";
import type { PublicCampSettings } from "@/lib/supabase";
import {
  getRegistrationWindowState,
  type RegistrationWindowState,
} from "@/lib/time";
import { Button, StatusBadge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface RegistrationCtaBannerProps {
  settings: Pick<
    PublicCampSettings,
    | "campStartDate"
    | "registrationOpensAt"
    | "registrationClosesAt"
    | "timezone"
  >;
  totalSeatsLeft: number;
  /** Layout preset for hero actions, full CTA band, or inline status strip. */
  variant?: "hero" | "band" | "inline";
  /** Optional secondary CTA shown alongside primary CTA in hero mode. */
  secondaryHref?: string;
  secondaryLabel?: string;
  /** Show subtle Donate link in band mode (DESIGN.md §9.1). */
  showDonateLink?: boolean;
  className?: string;
}

const BADGE_VARIANT_BY_PHASE = {
  open: "approved",
  waitlist: "waitlist",
  before_open: "info",
  closed: "pending",
} as const;

/**
 * Shared dynamic Registration CTA & status banner (TASKS.md J6):
 * Evaluates registration window state from camp settings + live seats without
 * calling `new Date()` during SSR (keeping Next.js 16 prerendering & hydration clean).
 */
export function RegistrationCtaBanner({
  settings,
  totalSeatsLeft,
  variant = "inline",
  secondaryHref = "/curriculum",
  secondaryLabel = "View Curriculum",
  showDonateLink = true,
  className,
}: RegistrationCtaBannerProps) {
  // Deterministic SSR initial state (uses registrationOpensAt as neutral baseline)
  const [windowState, setWindowState] = useState<RegistrationWindowState>(() =>
    getRegistrationWindowState(
      settings,
      totalSeatsLeft,
      new Date(settings.registrationOpensAt)
    )
  );

  useEffect(() => {
    const sync = () => {
      setWindowState(
        getRegistrationWindowState(settings, totalSeatsLeft, new Date())
      );
    };
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => window.clearInterval(id);
  }, [settings, totalSeatsLeft]);

  const badgeVariant = BADGE_VARIANT_BY_PHASE[windowState.phase];

  const primaryButton = windowState.isRegisterEnabled ? (
    <Button
      variant="primary"
      size="lg"
      leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
      asChild
    >
      <Link href={windowState.ctaHref}>{windowState.ctaLabel}</Link>
    </Button>
  ) : (
    <Button
      variant="primary"
      size="lg"
      leadingIcon={<Sparkles className="size-5" aria-hidden="true" />}
      asChild
    >
      <Link href={windowState.ctaHref}>{windowState.ctaLabel}</Link>
    </Button>
  );

  if (variant === "hero") {
    return (
      <div className={cn("flex flex-col items-start gap-4", className)}>
        <div className="flex flex-wrap items-center gap-3.5">
          {primaryButton}

          <Button
            variant="secondary"
            size="lg"
            trailingIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            asChild
          >
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </Button>
        </div>

        <StatusBadge variant={badgeVariant} dot>
          {windowState.badgeLabel}
        </StatusBadge>
      </div>
    );
  }

  if (variant === "band") {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-5 text-center",
          className
        )}
      >
        <StatusBadge variant={badgeVariant} dot>
          {windowState.badgeLabel}
        </StatusBadge>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          {primaryButton}
          <Button
            variant="secondary"
            size="lg"
            trailingIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            asChild
          >
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </Button>
        </div>

        {showDonateLink && (
          <Link
            href="/donate"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-300 transition-colors hover:text-gold-400 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
          >
            <Heart className="size-4 text-gold-400" aria-hidden="true" />
            <span>Support young scientists</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
            <span className="text-cyan-400 underline underline-offset-4">
              Donate
            </span>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-space-800/70 px-5 py-4 backdrop-blur-md",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge variant={badgeVariant} dot>
          {windowState.badgeLabel}
        </StatusBadge>
        <span className="text-sm text-ink-300">
          {windowState.phase === "open"
            ? "Spots are filled on a first-come, staff-approved basis."
            : windowState.phase === "waitlist"
              ? "Join the waitlist and we will email you if a seat opens."
              : windowState.phase === "before_open"
                ? "Preview the curriculum now and get ready for opening day."
                : "Have questions about upcoming camp seasons? Reach out to our team."}
        </span>
      </div>
      {primaryButton}
    </div>
  );
}
