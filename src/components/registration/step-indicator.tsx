"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RegistrationStepMeta {
  number: number;
  label: string;
  shortLabel: string;
}

export const REGISTRATION_STEPS: readonly RegistrationStepMeta[] = [
  { number: 1, label: "Parent", shortLabel: "Parent" },
  { number: 2, label: "Child(ren)", shortLabel: "Child" },
  { number: 3, label: "Division", shortLabel: "Division" },
  { number: 4, label: "Emergency", shortLabel: "Contact" },
  { number: 5, label: "Consents", shortLabel: "Consents" },
  { number: 6, label: "Review", shortLabel: "Review" },
] as const;

export interface StepIndicatorProps {
  /** Current 1-indexed step (1..6). */
  currentStep: number;
  /** Highest step reached so users can click back to completed steps. */
  highestStep?: number;
  /** Optional handler to jump to a previously completed step. */
  onStepSelect?: (step: number) => void;
  className?: string;
}

const emptySubscribe = () => () => {};

/**
 * 6-orb registration wizard step indicator (DESIGN.md §8 Forms):
 * - Completed orbs: gold with crisp checkmark.
 * - Active orb: electric cyan with subtle pulse (static under reduced motion).
 * - Future orbs: muted deep-space navy.
 * Responsive and readable down to 375px mobile width.
 */
export function StepIndicator({
  currentStep,
  highestStep = currentStep,
  onStepSelect,
  className,
}: StepIndicatorProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);

  const activeMeta =
    REGISTRATION_STEPS[Math.max(0, Math.min(5, currentStep - 1))] ??
    REGISTRATION_STEPS[0];

  return (
    <nav aria-label="Registration progress" className={cn("w-full", className)}>
      <div className="mb-3 flex items-center justify-between gap-2 sm:hidden">
        <span className="text-xs font-semibold tracking-[0.1em] text-cyan-400 uppercase tabular-nums">
          Step {currentStep} of {REGISTRATION_STEPS.length}
        </span>
        <span className="font-heading text-sm font-semibold text-ink-50">
          {activeMeta.label}
        </span>
      </div>

      <ol className="relative flex w-full items-start justify-between">
        {/* Connecting base rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] right-4 left-4 h-0.5 rounded-full bg-space-600/80 sm:top-5 sm:right-6 sm:left-6"
        />

        {/* Completed gold-to-cyan progress fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] left-4 h-0.5 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-cyan-400 transition-all duration-300 sm:top-5 sm:left-6"
          style={{
            width: `calc(${((currentStep - 1) / (REGISTRATION_STEPS.length - 1)) * 100}% - ${currentStep === 1 ? "0px" : "24px"})`,
          }}
        />

        {REGISTRATION_STEPS.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const canJump =
            Boolean(onStepSelect) &&
            step.number !== currentStep &&
            step.number <= highestStep;

          const orbClasses = cn(
            "relative z-10 flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-all duration-200 sm:size-10 sm:text-sm font-heading tabular-nums",
            isCompleted &&
              "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold",
            isCurrent &&
              "border-cyan-400 bg-space-900 text-cyan-400 shadow-glow-cyan ring-4 ring-cyan-400/20",
            !isCompleted &&
              !isCurrent &&
              "border-space-600 bg-space-900 text-ink-500"
          );

          const orbContent = (
            <>
              {isCurrent && !reducedMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-cyan-400/25"
                  style={{ animationDuration: "2.4s" }}
                />
              )}
              {isCompleted ? (
                <Check className="size-4 stroke-[2.75]" aria-hidden="true" />
              ) : (
                <span>{step.number}</span>
              )}
            </>
          );

          return (
            <li
              key={step.number}
              className="flex flex-1 flex-col items-center gap-2 text-center"
              aria-current={isCurrent ? "step" : undefined}
            >
              {canJump ? (
                <button
                  type="button"
                  onClick={() => onStepSelect?.(step.number)}
                  aria-label={`Go to step ${step.number}: ${step.label}`}
                  className={cn(
                    orbClasses,
                    "cursor-pointer hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  )}
                >
                  {orbContent}
                </button>
              ) : (
                <span className={orbClasses}>{orbContent}</span>
              )}

              <span
                className={cn(
                  "hidden text-xs font-medium sm:block",
                  isCurrent
                    ? "font-semibold text-cyan-400"
                    : isCompleted
                      ? "text-gold-400"
                      : "text-ink-500"
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
