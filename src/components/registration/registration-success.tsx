"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  Mail,
  Rocket,
  Sparkles,
} from "lucide-react";
import { Button, FeaturedCard, StatusBadge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface SubmittedChildResult {
  firstName: string;
  divisionName?: string;
  status: "pending" | "waitlist";
}

export interface RegistrationSuccessProps {
  results: SubmittedChildResult[];
  mode?: "live" | "preview";
  parentEmail?: string;
  className?: string;
}

const emptySubscribe = () => () => {};

/**
 * Celebratory rocket launch confirmation screen (DESIGN.md §9.4):
 * Displays rocket launch animation (static under prefers-reduced-motion),
 * per-child status badges (Pending Review vs Waitlist), and next steps.
 */
export function RegistrationSuccess({
  results,
  mode = "live",
  parentEmail,
  className,
}: RegistrationSuccessProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);

  const hasWaitlist = results.some((r) => r.status === "waitlist");

  return (
    <FeaturedCard
      className={cn(
        "mx-auto flex w-full max-w-[720px] flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12",
        className
      )}
    >
      {/* Rocket launch badge with gentle launch motion (honors reduced motion) */}
      <div className="relative flex size-24 items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-radial from-gold-500/35 via-cyan-400/20 to-transparent blur-xl"
        />
        <motion.div
          initial={reducedMotion ? false : { y: 28, opacity: 0, scale: 0.85 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 20 }
          }
          className="relative z-10 flex size-20 items-center justify-center rounded-3xl border border-gold-500/45 bg-space-900/90 text-gold-400 shadow-glow-gold"
        >
          <Rocket className="size-10" strokeWidth={1.75} aria-hidden="true" />
        </motion.div>

        {!reducedMotion && (
          <>
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0.7], scale: [0.5, 1.15, 1] }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="absolute -top-1 -right-1 text-cyan-400"
            >
              <Sparkles className="size-5" />
            </motion.span>
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0.7], scale: [0.5, 1.1, 1] }}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="absolute -bottom-1 -left-1 text-gold-400"
            >
              <Sparkles className="size-4" />
            </motion.span>
          </>
        )}
      </div>

      <div className="mt-5">
        <StatusBadge variant={hasWaitlist ? "waitlist" : "approved"} dot>
          {hasWaitlist
            ? "Application & Waitlist Received"
            : "Mission Submitted"}
        </StatusBadge>
      </div>

      <h2 className="type-h1 mt-4 text-ink-50">
        Mission <span className="text-gold-gradient">submitted!</span>
      </h2>

      <p className="type-body-lg mt-3 max-w-lg text-ink-300">
        Thank you for registering with Ingenium Science Academy! We&apos;ll
        review your application and email you
        {parentEmail ? ` at ${parentEmail}` : ""} as soon as your seat is
        approved.
      </p>

      {/* Per-child status breakdown */}
      {results.length > 0 && (
        <ul
          aria-label="Registered students status"
          className="mt-7 w-full max-w-md space-y-2.5 text-left"
        >
          {results.map((child, idx) => (
            <li
              key={`${child.firstName}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-space-900/75 px-4 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <CheckCircle2
                  className="size-5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate font-heading text-base font-semibold text-ink-50">
                    {child.firstName}
                  </p>
                  {child.divisionName && (
                    <p className="truncate text-xs text-ink-300">
                      {child.divisionName}
                    </p>
                  )}
                </div>
              </div>
              <StatusBadge
                variant={child.status === "waitlist" ? "waitlist" : "pending"}
                dot
              >
                {child.status === "waitlist" ? "Waitlist" : "Pending Review"}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}

      {/* Preview-mode disclaimer when previewing or DB setup is pending */}
      {mode === "preview" && (
        <div
          role="status"
          className="mt-6 flex w-full max-w-md items-start gap-3 rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-left text-sm text-ink-50"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-cyan-400"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-ink-300">
            <strong className="text-ink-50">Preview mode:</strong> No live
            database record was created. You walked through the full 6-step
            registration flow cleanly without storing any personal data.
          </p>
        </div>
      )}

      <div className="mt-6 flex w-full max-w-md items-start gap-3 rounded-xl border border-white/10 bg-space-900/60 px-4 py-3.5 text-left text-xs leading-relaxed text-ink-300 sm:text-sm">
        <Mail
          className="mt-0.5 size-4 shrink-0 text-gold-400"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-ink-50">
            Once approved, your child logs in with their username on our Login
            page to track <strong className="text-ink-50">Attendance</strong>,
            access <strong className="text-ink-50">Google Classroom</strong>{" "}
            links, and earn their{" "}
            <strong className="text-ink-50">Certificate of Completion</strong>.
          </p>
          <p className="text-xs text-ink-300">
            All homework, assignments, quizzes, materials, feedback, and session
            recordings happen directly on Google Classroom.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
        <Button
          variant="primary"
          size="lg"
          leadingIcon={<Compass className="size-5" aria-hidden="true" />}
          asChild
        >
          <Link href="/curriculum">Explore Curriculum</Link>
        </Button>

        <Button
          variant="secondary"
          size="lg"
          trailingIcon={<ArrowRight className="size-4" aria-hidden="true" />}
          asChild
        >
          <Link href="/">Return to Home</Link>
        </Button>
      </div>
    </FeaturedCard>
  );
}
