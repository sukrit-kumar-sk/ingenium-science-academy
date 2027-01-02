"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { AnnouncementBanner } from "@/components/layout";
import {
  Button,
  GlassCard,
  ProgressBar,
  StatusBadge,
  toast,
} from "@/components/ui";
import type { StudentDashboardData } from "@/lib/student";
import { MissionMap } from "./mission-map";
import { StudentShell } from "./student-shell";
import { StudentTodayCard } from "./student-today-card";
import { TimeTravelBar } from "./time-travel-bar";

export interface StudentOverviewProps {
  data: StudentDashboardData;
}

/**
 * Simplified Kid-First Student Mission Control Home:
 * - Today's Class + Giant Open Google Classroom & Join Class (Meet) buttons
 * - Google Classroom Hub card (explaining homework, quizzes, materials & recordings live there)
 * - Attendance summary & Certificate of Completion progress/download card
 * - 10-day Attendance Tracker
 */
export function StudentOverview({ data }: StudentOverviewProps) {
  const [copied, setCopied] = useState(false);

  const previewQuery = data.isPreview ? "?preview=1" : "";
  const topAnnouncement = data.announcements[0] ?? null;
  const minAttendance = data.campSettings.certificateMinAttendance;
  const remainingDays = Math.max(minAttendance - data.attendedCount, 0);
  const certificateUrl = data.isPreview
    ? "/api/certificate/preview?preview=1"
    : "/api/certificate/me";

  const handleClassroomClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!data.classroomLink || data.classroomLink.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Your real Google Classroom link unlocks once camp staff share it!"
      );
    }
  };

  const handleCopyCode = async () => {
    if (!data.classroomCode) return;
    try {
      await navigator.clipboard.writeText(data.classroomCode);
      setCopied(true);
      toast.success(`Copied join code ${data.classroomCode}`);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Couldn't copy automatically — please highlight the code.");
    }
  };

  return (
    <StudentShell
      isPreview={data.isPreview}
      classroomLink={data.classroomLink}
      classroomCode={data.classroomCode}
      announcement={
        topAnnouncement ? (
          <AnnouncementBanner
            label={topAnnouncement.title}
            message={topAnnouncement.message}
            action={
              topAnnouncement.actionLabel && topAnnouncement.actionHref
                ? {
                    label: topAnnouncement.actionLabel,
                    href:
                      data.isPreview &&
                      topAnnouncement.actionHref.startsWith("/")
                        ? `${topAnnouncement.actionHref}${previewQuery}`
                        : topAnnouncement.actionHref,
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
              Click below to join class or open Google Classroom.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-space-800/75 px-5 py-3.5 backdrop-blur-md sm:self-auto">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success"
            >
              <CalendarCheck className="size-6" strokeWidth={2} />
            </span>
            <div>
              <p className="font-heading text-2xl font-bold text-ink-50 tabular-nums">
                {data.attendedCount} / {data.totalSessions}
              </p>
              <p className="text-sm font-medium text-ink-300">
                Classes Attended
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
          classroomCode={data.classroomCode}
          attendedCount={data.attendedCount}
          totalSessions={data.totalSessions}
          certificateEligible={data.certificateEligible}
          isPreview={data.isPreview}
        />

        {/* 2. GOOGLE CLASSROOM HUB & CERTIFICATE CARD (Side-by-side) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Google Classroom Hub */}
          <GlassCard className="flex flex-col justify-between gap-5 p-6">
            <div>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-400"
                >
                  <GraduationCap className="size-6" strokeWidth={2} />
                </span>
                <div>
                  <h2 className="type-h3 text-ink-50">Google Classroom</h2>
                  <StatusBadge variant="info" dot className="mt-1">
                    All Class Work Here
                  </StatusBadge>
                </div>
              </div>

              <p className="mt-4 text-[18px] leading-relaxed text-ink-300">
                Homework, quizzes, class materials &amp; recordings are all on{" "}
                <strong className="text-ink-50">Google Classroom</strong>! Open
                it anytime to check your work or replay a class.
              </p>

              {data.classroomCode && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-gold-500/30 bg-space-900/75 px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                      Class Join Code
                    </p>
                    <p className="font-mono text-lg font-bold tracking-wider text-gold-400">
                      {data.classroomCode}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleCopyCode}
                    leadingIcon={
                      copied ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )
                    }
                  >
                    {copied ? "Copied!" : "Copy Code"}
                  </Button>
                </div>
              )}
            </div>

            <Button
              variant="primary"
              size="student"
              leadingIcon={
                <GraduationCap className="size-5" aria-hidden="true" />
              }
              trailingIcon={
                <ExternalLink className="size-5" aria-hidden="true" />
              }
              className="w-full text-[18px]"
              asChild
            >
              <a
                href={data.classroomLink ?? "#preview-classroom"}
                target={
                  data.classroomLink && !data.classroomLink.startsWith("#")
                    ? "_blank"
                    : undefined
                }
                rel={
                  data.classroomLink && !data.classroomLink.startsWith("#")
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={handleClassroomClick}
              >
                Open Google Classroom
              </a>
            </Button>
          </GlassCard>

          {/* Certificate of Completion Progress */}
          <GlassCard className="flex flex-col justify-between gap-5 p-6">
            <div>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gold-500/15 text-gold-400"
                >
                  <Award className="size-6" strokeWidth={2} />
                </span>
                <div>
                  <h2 className="type-h3 text-ink-50">My Certificate</h2>
                  <StatusBadge
                    variant={data.certificateEligible ? "approved" : "gold"}
                    dot
                    className="mt-1"
                  >
                    {data.certificateEligible
                      ? "Ready to Download!"
                      : `${remainingDays} more ${remainingDays === 1 ? "class" : "classes"} to go`}
                  </StatusBadge>
                </div>
              </div>

              <p className="mt-4 text-[18px] leading-relaxed text-ink-300">
                {data.certificateEligible
                  ? "Awesome work! You attended enough live classes to unlock your Certificate of Completion."
                  : `Attend ${minAttendance} of ${data.totalSessions} live classes to unlock your Certificate of Completion!`}
              </p>

              <div className="mt-5">
                <ProgressBar
                  value={Math.min(data.attendedCount, minAttendance)}
                  max={Math.max(1, minAttendance)}
                  tone={data.certificateEligible ? "success" : "gold"}
                  label="Attendance goal"
                  valueLabel={`${data.attendedCount} / ${minAttendance} classes`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {(data.certificateEligible || data.isPreview) && (
                <Button
                  variant={data.certificateEligible ? "primary" : "secondary"}
                  size="student"
                  leadingIcon={
                    <Download className="size-5" aria-hidden="true" />
                  }
                  className="w-full text-[18px]"
                  asChild
                >
                  <a
                    href={certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data.certificateEligible ? "Download PDF" : "Preview PDF"}
                  </a>
                </Button>
              )}
              <Button
                variant="secondary"
                size="student"
                trailingIcon={
                  <ArrowRight className="size-5" aria-hidden="true" />
                }
                className="w-full text-[18px]"
                asChild
              >
                <Link href={`/student/badges${previewQuery}`}>See Details</Link>
              </Button>
            </div>
          </GlassCard>
        </div>

        {/* 3. 10-DAY ATTENDANCE TRACKER */}
        <MissionMap missions={data.missions} />
      </div>
    </StudentShell>
  );
}
