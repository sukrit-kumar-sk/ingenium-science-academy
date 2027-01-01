"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/layout";
import {
  Button,
  FeaturedCard,
  GlassCard,
  ProgressRing,
  StatusBadge,
  SubjectBadge,
  XpLevelBadge,
} from "@/components/ui";
import type { StudentDashboardData } from "@/lib/student";
import { getXpProgress, XP_LEVELS } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { BadgeCelebration, type CelebratedBadge } from "./badge-celebration";
import { StudentShell } from "./student-shell";
import { StudentSubjectIcon } from "./subject-icon";

export interface StudentBadgesViewProps {
  data: StudentDashboardData;
}

/**
 * Student Badges & XP Ladder Page (DESIGN.md §8 & §9.7):
 * Animated XP ProgressRing, 5-tier XP level ladder (Cadet -> Ingenium Legend),
 * and full 10-subject hexagonal SubjectBadge showcase (earned & locked states).
 */
export function StudentBadgesView({ data }: StudentBadgesViewProps) {
  const [celebrating, setCelebrating] = useState<CelebratedBadge | null>(null);
  const xpProgress = getXpProgress(data.totalXp);
  const earnedCount = data.badges.filter((b) => b.earned).length;
  const pendingHomeworkCount = data.homework.filter(
    (h) => h.status === "not_started" || h.status === "draft"
  ).length;
  const sampleBadge = data.badges.find((b) => b.earned) ?? data.badges[0];

  return (
    <StudentShell
      isPreview={data.isPreview}
      pendingHomeworkCount={pendingHomeworkCount}
      header={
        <div>
          <p className="type-eyebrow">Achievements &amp; XP</p>
          <h1 className="type-h1 mt-1 text-ink-50">My Science Badges</h1>
          <p className="mt-1 text-[18px] text-ink-300">
            Attend live classes and finish missions to earn XP and unlock all 10
            subject badges!
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* XP Ring & 5-Tier Level Ladder */}
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-center">
            <ProgressRing
              value={xpProgress.progressPercent}
              max={100}
              size={132}
              strokeWidth={10}
              valueLabel={`${data.totalXp}`}
              sublabel="TOTAL XP"
            />

            <div className="flex flex-1 flex-col items-center text-center md:items-start md:text-left">
              <XpLevelBadge xp={data.totalXp} showXp={false} size="md" />
              <h2 className="type-h2 mt-3 text-ink-50">
                {xpProgress.currentLevel.name}
              </h2>
              <p className="mt-1 text-[18px] text-ink-300">
                {xpProgress.currentLevel.tagline}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-gold-400">
                <Sparkles className="size-4" aria-hidden="true" />
                <span>
                  {xpProgress.nextLevel
                    ? `${xpProgress.xpNeededForNext} more XP to reach ${xpProgress.nextLevel.name}!`
                    : "You reached the highest Ingenium rank!"}
                </span>
              </p>
            </div>
          </div>

          {/* 5-tier XP level ladder */}
          <ol
            aria-label="XP level progression"
            className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-5"
          >
            {XP_LEVELS.map((lvl) => {
              const reached = data.totalXp >= lvl.minXp;
              const isCurrent = xpProgress.currentLevel.key === lvl.key;
              return (
                <li
                  key={lvl.key}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border p-3.5 text-center",
                    isCurrent
                      ? "border-gold-500 bg-gold-500/12 shadow-glow-gold"
                      : reached
                        ? "border-success/35 bg-success/10"
                        : "border-white/8 bg-space-900/60"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {reached && (
                      <CheckCircle2
                        className="size-4 text-success"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-heading text-base font-semibold text-ink-50">
                      {lvl.name}
                    </span>
                  </div>
                  <span className="mt-1 text-xs font-semibold text-cyan-400 tabular-nums">
                    {lvl.minXp} XP
                  </span>
                </li>
              );
            })}
          </ol>
        </FeaturedCard>

        {/* Full 10-Subject Hexagonal Badge Grid */}
        <GlassCard className="p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="type-h2 text-ink-50">10 Subject Badges</h2>
              <p className="mt-1 text-[18px] text-ink-300">
                Collect a hexagon badge for every camp day you complete!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge variant="gold" dot>
                {earnedCount} of {data.badges.length} unlocked
              </StatusBadge>
              {data.isPreview && sampleBadge && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leadingIcon={
                    <Sparkles className="size-4" aria-hidden="true" />
                  }
                  onClick={() =>
                    setCelebrating({
                      label: sampleBadge.label,
                      accentColor: sampleBadge.accentColor,
                      iconName: sampleBadge.iconName,
                      xpAwarded: 40,
                    })
                  }
                >
                  Test Celebration
                </Button>
              )}
            </div>
          </div>

          {data.badges.length === 0 ? (
            <EmptyState
              variant="badges"
              title="Your badge case is ready!"
              description="Attend your first live class to unlock your very first hexagon badge."
            />
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {data.badges.map((badge) => (
                <div
                  key={badge.badgeKey}
                  className="flex flex-col items-center rounded-2xl border border-white/8 bg-space-900/55 p-4 text-center"
                >
                  <SubjectBadge
                    label={badge.label}
                    accentColor={badge.accentColor}
                    earned={badge.earned}
                    earnedDate={badge.earnedDate ?? undefined}
                    unlockHint={badge.unlockHint}
                    size="md"
                    icon={
                      <StudentSubjectIcon
                        name={badge.iconName}
                        className="size-7"
                      />
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <BadgeCelebration
        badge={celebrating}
        onClose={() => setCelebrating(null)}
      />
    </StudentShell>
  );
}
