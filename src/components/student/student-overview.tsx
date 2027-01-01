"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Video } from "lucide-react";
import { AnnouncementBanner } from "@/components/layout";
import {
  Button,
  GlassCard,
  ProgressRing,
  StatusBadge,
  SubjectBadge,
  XpLevelBadge,
} from "@/components/ui";
import type { StudentDashboardData, StudentHomeworkItem } from "@/lib/student";
import { getXpProgress } from "@/lib/utils";
import { MissionMap } from "./mission-map";
import { StudentShell } from "./student-shell";
import { StudentTodayCard } from "./student-today-card";
import { StudentSubjectIcon } from "./subject-icon";
import { TimeTravelBar } from "./time-travel-bar";

export interface StudentOverviewProps {
  data: StudentDashboardData;
}

function getHomeworkBadge(status: StudentHomeworkItem["status"]) {
  if (status === "reviewed") {
    return { variant: "approved" as const, label: "Reviewed" };
  }
  if (status === "submitted") {
    return { variant: "info" as const, label: "Submitted" };
  }
  if (status === "draft") {
    return { variant: "pending" as const, label: "In Progress" };
  }
  return { variant: "pending" as const, label: "Not Started" };
}

/**
 * Complete Kid-First Student Mission Control Home (DESIGN.md §9.7):
 * Greeting + XP ring, Giant Today Card, My Homework preview, My Badges preview,
 * 10-dot Mission Map, and Recordings shortcut.
 */
export function StudentOverview({ data }: StudentOverviewProps) {
  const xpProgress = getXpProgress(data.totalXp);
  const earnedBadgesCount = data.badges.filter((b) => b.earned).length;
  const pendingHomeworkCount = data.homework.filter(
    (h) => h.status === "not_started" || h.status === "draft"
  ).length;

  const previewQuery = data.isPreview ? "?preview=1" : "";
  const topAnnouncement = data.announcements[0] ?? null;

  return (
    <StudentShell
      isPreview={data.isPreview}
      pendingHomeworkCount={pendingHomeworkCount}
      announcement={
        topAnnouncement ? (
          <AnnouncementBanner
            label={topAnnouncement.title}
            message={topAnnouncement.message}
            action={
              topAnnouncement.actionLabel && topAnnouncement.actionHref
                ? {
                    label: topAnnouncement.actionLabel,
                    href: topAnnouncement.actionHref,
                  }
                : undefined
            }
          />
        ) : undefined
      }
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="type-eyebrow">{data.divisionName}</p>
            <h1 className="type-h1 mt-1 text-ink-50">
              Hi,{" "}
              <span className="text-gold-gradient">
                {data.studentFirstName}!
              </span>
            </h1>
            <p className="mt-1 text-[18px] text-ink-300">
              Welcome to your Mission Control dashboard.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start rounded-2xl border border-white/10 bg-space-800/75 px-4 py-3 backdrop-blur-md sm:self-auto">
            <ProgressRing
              value={xpProgress.progressPercent}
              max={100}
              size={68}
              strokeWidth={7}
              valueLabel={`${data.totalXp}`}
              sublabel="XP"
            />
            <div className="flex flex-col gap-1.5">
              <XpLevelBadge xp={data.totalXp} showXp={false} size="md" />
              <p className="text-sm text-ink-300">
                {xpProgress.nextLevel
                  ? `${xpProgress.xpNeededForNext} XP to ${xpProgress.nextLevel.name}`
                  : "Max level reached!"}
              </p>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {data.isPreview && (
          <TimeTravelBar activeSimulate={data.simulatedPhaseParam} />
        )}

        {/* 1. GIANT TODAY CARD */}
        <StudentTodayCard
          phaseState={data.phaseState}
          timezone={data.campSettings.timezone}
          classroomLink={data.classroomLink}
          earnedBadgesCount={earnedBadgesCount}
          totalBadgesCount={data.badges.length}
          isPreview={data.isPreview}
        />

        {/* 2. MY HOMEWORK & MY BADGES (Side-by-side) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* My Homework Preview */}
          <GlassCard className="flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400"
                  >
                    <BookOpen className="size-5" strokeWidth={2} />
                  </span>
                  <h2 className="type-h3 text-ink-50">My Homework</h2>
                </div>
                <span className="text-sm font-semibold text-ink-300">
                  {data.homework.length} missions
                </span>
              </div>

              <ul className="space-y-3">
                {data.homework.slice(0, 3).map((item) => {
                  const pill = getHomeworkBadge(item.status);
                  return (
                    <li
                      key={item.assignmentId}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-space-900/70 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span
                          aria-hidden="true"
                          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${item.accentColor}22`,
                            color: item.accentColor,
                          }}
                        >
                          <StudentSubjectIcon
                            name={item.iconName}
                            className="size-6"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-heading text-[18px] font-semibold text-ink-50">
                            Day {item.dayNumber} · {item.subjectTitle}
                          </p>
                          <p className="truncate text-base text-ink-300">
                            {item.title}
                          </p>
                        </div>
                      </div>

                      <StatusBadge variant={pill.variant} dot>
                        {item.score !== null ? `${item.score}/10` : pill.label}
                      </StatusBadge>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5">
              <Button
                variant="secondary"
                size="student"
                trailingIcon={
                  <ArrowRight className="size-5" aria-hidden="true" />
                }
                className="w-full text-[18px]"
                asChild
              >
                <Link href={`/student/homework${previewQuery}`}>
                  See All Homework
                </Link>
              </Button>
            </div>
          </GlassCard>

          {/* My Badges Preview */}
          <GlassCard className="flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="type-h3 text-ink-50">My Badges</h2>
                <StatusBadge variant="gold" dot>
                  {earnedBadgesCount} of {data.badges.length} earned
                </StatusBadge>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {data.badges.slice(0, 5).map((badge) => (
                  <div
                    key={badge.badgeKey}
                    className="flex flex-col items-center"
                  >
                    <SubjectBadge
                      label={badge.label}
                      accentColor={badge.accentColor}
                      earned={badge.earned}
                      unlockHint={badge.unlockHint}
                      size="sm"
                      icon={
                        <StudentSubjectIcon
                          name={badge.iconName}
                          className="size-5"
                        />
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <Button
                variant="secondary"
                size="student"
                trailingIcon={
                  <ArrowRight className="size-5" aria-hidden="true" />
                }
                className="w-full text-[18px]"
                asChild
              >
                <Link href={`/student/badges${previewQuery}`}>
                  View All 10 Badges
                </Link>
              </Button>
            </div>
          </GlassCard>
        </div>

        {/* 3. MY MISSION MAP (10 Dots) */}
        <MissionMap missions={data.missions} />

        {/* 4. MISSED A CLASS? RECORDINGS SHORTCUT */}
        <GlassCard className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gold-500/15 text-gold-400"
            >
              <Video className="size-7" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="type-h3 text-ink-50">Missed a class?</h2>
              <p className="text-[18px] text-ink-300">
                Watch recorded lessons anytime at your own pace!
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="student"
            trailingIcon={<ArrowRight className="size-5" aria-hidden="true" />}
            className="w-full text-[18px] sm:w-auto"
            asChild
          >
            <Link href={`/student/recordings${previewQuery}`}>
              Watch Recordings
            </Link>
          </Button>
        </GlassCard>
      </div>
    </StudentShell>
  );
}
