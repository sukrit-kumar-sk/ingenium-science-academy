"use client";

import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { EmptyState } from "@/components/layout";
import { Button, GlassCard, StatusBadge } from "@/components/ui";
import type { StudentDashboardData, StudentHomeworkItem } from "@/lib/student";
import { StudentShell } from "./student-shell";
import { StudentSubjectIcon } from "./subject-icon";

export interface StudentHomeworkListProps {
  data: StudentDashboardData;
}

function getStatusMeta(status: StudentHomeworkItem["status"]) {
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
 * Kid-first Student Homework List (DESIGN.md §9.7 & J10):
 * Large >=18px text, >=56px buttons, clear status pills, teacher feedback preview.
 */
export function StudentHomeworkList({ data }: StudentHomeworkListProps) {
  const pendingCount = data.homework.filter(
    (h) => h.status === "not_started" || h.status === "draft"
  ).length;
  const previewQuery = data.isPreview ? "?preview=1" : "";

  return (
    <StudentShell
      isPreview={data.isPreview}
      pendingHomeworkCount={pendingCount}
      header={
        <div>
          <p className="type-eyebrow">{data.divisionName}</p>
          <h1 className="type-h1 mt-1 text-ink-50">My Homework Missions</h1>
          <p className="mt-1 text-[18px] text-ink-300">
            Complete fun missions after class to earn XP and unlock your subject
            badges!
          </p>
        </div>
      }
    >
      {data.homework.length === 0 ? (
        <EmptyState
          variant="homework"
          title="No homework yet!"
          description="Your first mission briefing arrives right after Day 1 class."
        />
      ) : (
        <div className="flex flex-col gap-5">
          {data.homework.map((item) => {
            const pill = getStatusMeta(item.status);
            return (
              <GlassCard key={item.assignmentId} className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${item.accentColor}22`,
                        color: item.accentColor,
                      }}
                    >
                      <StudentSubjectIcon
                        name={item.iconName}
                        className="size-7"
                      />
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold tracking-[0.08em] text-cyan-400 uppercase">
                          Day {item.dayNumber} · {item.subjectTitle}
                        </span>
                        <StatusBadge variant={pill.variant} dot>
                          {pill.label}
                        </StatusBadge>
                        {item.score !== null && (
                          <StatusBadge variant="gold">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                            Score: {item.score}/10
                          </StatusBadge>
                        )}
                      </div>

                      <h2 className="type-h3 mt-2 text-ink-50">{item.title}</h2>
                      <p className="mt-2 max-w-prose text-[18px] leading-relaxed text-ink-300">
                        {item.instructionsPreview}
                      </p>

                      {item.dueAt && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-base text-ink-300">
                          <Clock
                            className="size-4 text-gold-400"
                            aria-hidden="true"
                          />
                          <span>Due {item.dueAt.slice(0, 10)}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Button
                      variant={
                        item.status === "not_started" || item.status === "draft"
                          ? "primary"
                          : "secondary"
                      }
                      size="student"
                      leadingIcon={
                        item.status === "reviewed" ? (
                          <CheckCircle2 className="size-5" aria-hidden="true" />
                        ) : (
                          <BookOpen className="size-5" aria-hidden="true" />
                        )
                      }
                      className="w-full text-[18px] sm:w-auto"
                      asChild
                    >
                      <Link
                        href={`/student/homework/${item.dayNumber}${previewQuery}`}
                      >
                        {item.status === "not_started"
                          ? "Start Mission"
                          : item.status === "draft"
                            ? "Keep Going"
                            : "View Mission"}
                      </Link>
                    </Button>
                  </div>
                </div>

                {item.feedback && (
                  <div className="mt-5 flex items-start gap-3 rounded-2xl border border-gold-500/25 bg-gold-500/10 p-4">
                    <MessageSquare
                      className="mt-1 size-5 shrink-0 text-gold-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-heading text-base font-semibold text-gold-400">
                        Teacher Feedback ({item.teacherName})
                      </p>
                      <p className="mt-1 text-[18px] leading-relaxed text-ink-50">
                        &ldquo;{item.feedback}&rdquo;
                      </p>
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </StudentShell>
  );
}
