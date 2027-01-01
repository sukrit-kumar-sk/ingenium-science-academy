"use client";

import { useEffect, useSyncExternalStore } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { Button, SubjectBadge, toast } from "@/components/ui";
import { StudentSubjectIcon } from "./subject-icon";

export interface CelebratedBadge {
  label: string;
  accentColor: string;
  iconName: string;
  xpAwarded?: number;
}

export interface BadgeCelebrationProps {
  badge: CelebratedBadge | null;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

/**
 * Celebratory hexagonal badge pop-in overlay + gold/cyan confetti burst
 * (DESIGN.md §7 Motion #7 & TASKS.md J12).
 * Completely disables confetti and spring motion when prefers-reduced-motion is on.
 */
export function BadgeCelebration({ badge, onClose }: BadgeCelebrationProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);

  useEffect(() => {
    if (!badge) return;

    toast.success(
      badge.xpAwarded
        ? `You earned the ${badge.label} Badge! (+${badge.xpAwarded} XP)`
        : `You earned the ${badge.label} Badge!`
    );

    const mediaReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion && !mediaReduced) {
      confetti({
        particleCount: 70,
        spread: 72,
        origin: { y: 0.58 },
        colors: ["#FFCB5C", "#F5B935", "#38D6F5", "#F4F6FF"],
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [badge, onClose, reducedMotion]);

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Congratulations! You earned the ${badge.label} Badge`}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-space-950/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.82, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 24 }
            }
            onClick={(e) => e.stopPropagation()}
            className="glass-border relative flex w-full max-w-md flex-col items-center rounded-3xl p-8 text-center shadow-glow-gold glass-panel"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close badge celebration"
              className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-xl text-ink-300 transition-colors hover:bg-white/10 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-xs font-semibold tracking-[0.1em] text-gold-400 uppercase">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>Badge Unlocked!</span>
            </div>

            <div className="my-6">
              <SubjectBadge
                label={badge.label}
                accentColor={badge.accentColor}
                earned
                showLabel={false}
                size="lg"
                icon={
                  <StudentSubjectIcon
                    name={badge.iconName}
                    className="size-10"
                  />
                }
              />
            </div>

            <h2 className="type-h2 text-ink-50">
              You earned the{" "}
              <span className="text-gold-gradient">{badge.label} Badge!</span>
            </h2>

            {badge.xpAwarded && (
              <p className="mt-2 font-heading text-xl font-bold text-cyan-400">
                +{badge.xpAwarded} XP Earned
              </p>
            )}

            <p className="mt-2 text-[18px] text-ink-300">
              Awesome science work — this badge is now shining in your Mission
              Control collection!
            </p>

            <Button
              type="button"
              variant="primary"
              size="student"
              onClick={onClose}
              className="mt-6 w-full text-[20px]"
            >
              Awesome!
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
