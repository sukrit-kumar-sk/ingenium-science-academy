"use client";

import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import {
  Button,
  FeaturedCard,
  GlassCard,
  ProgressRing,
  StatusBadge,
  toast,
} from "@/components/ui";
import type { StudentDashboardData } from "@/lib/student";
import { formatDayShort } from "@/lib/time";
import { cn } from "@/lib/utils";
import { StudentShell } from "./student-shell";
import { StudentSubjectIcon } from "./subject-icon";

export interface StudentBadgesViewProps {
  data: StudentDashboardData;
}

/**
 * Student Attendance & Certificate of Completion Page (`/student/badges`).
 * Clean, kid-friendly progress tracker based solely on live session attendance.
 */
export function StudentBadgesView({ data }: StudentBadgesViewProps) {
  const minAttendance = data.campSettings.certificateMinAttendance;
  const remaining = Math.max(minAttendance - data.attendedCount, 0);
  const progressPercent = Math.min(
    100,
    Math.round((data.attendedCount / Math.max(1, minAttendance)) * 100)
  );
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

  return (
    <StudentShell
      isPreview={data.isPreview}
      classroomLink={data.classroomLink}
      classroomCode={data.classroomCode}
      header={
        <div>
          <p className="type-eyebrow">Attendance &amp; Certificate</p>
          <h1 className="type-h1 mt-1 text-ink-50">
            My Certificate of Completion
          </h1>
          <p className="mt-1 text-[18px] text-ink-300">
            Come to at least {minAttendance} of {data.totalSessions} live
            classes to earn your certificate!
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Main Certificate Card */}
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-center">
            <ProgressRing
              value={progressPercent}
              max={100}
              size={136}
              strokeWidth={11}
              valueLabel={`${data.attendedCount}/${minAttendance}`}
              sublabel="CLASSES"
            />

            <div className="flex flex-1 flex-col items-center text-center md:items-start md:text-left">
              <StatusBadge
                variant={data.certificateEligible ? "approved" : "gold"}
                dot
              >
                {data.certificateEligible
                  ? "Certificate Unlocked!"
                  : `${remaining} more ${remaining === 1 ? "class" : "classes"} needed`}
              </StatusBadge>

              <h2 className="type-h2 mt-3 text-ink-50">
                {data.certificateEligible
                  ? `Way to go, ${data.studentFirstName}!`
                  : "Keep coming to live class!"}
              </h2>
              <p className="mt-2 max-w-xl text-[18px] leading-relaxed text-ink-300">
                {data.certificateEligible
                  ? `You attended ${data.attendedCount} of ${data.totalSessions} classes. Click below to download your Certificate of Completion!`
                  : `You have attended ${data.attendedCount} of ${data.totalSessions} classes so far. Your certificate unlocks automatically at ${minAttendance} classes!`}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                {data.certificateEligible || data.isPreview ? (
                  <Button
                    variant="primary"
                    size="student"
                    leadingIcon={
                      <Award className="size-6" aria-hidden="true" />
                    }
                    trailingIcon={
                      <Download className="size-5" aria-hidden="true" />
                    }
                    className="min-h-[60px] text-[18px] shadow-glow-gold"
                    asChild
                  >
                    <a
                      href={certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {data.certificateEligible
                        ? "Download Certificate (PDF)"
                        : "Preview Sample Certificate (PDF)"}
                    </a>
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="student"
                    disabled
                    leadingIcon={
                      <Award className="size-5" aria-hidden="true" />
                    }
                    className="min-h-[56px] text-[18px]"
                  >
                    Unlocks at {minAttendance} Classes
                  </Button>
                )}
              </div>
            </div>
          </div>
        </FeaturedCard>

        {/* 10-Day Attendance Checklist */}
        <GlassCard className="p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-xl bg-success/15 text-success"
              >
                <CalendarCheck className="size-6" />
              </span>
              <div>
                <h2 className="type-h2 text-ink-50">My Attendance Record</h2>
                <p className="text-[18px] text-ink-300">
                  Every live class your teacher checks off appears right here.
                </p>
              </div>
            </div>
            <StatusBadge variant="approved" dot>
              {data.attendedCount} of {data.totalSessions} attended
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {data.missions.map((day) => (
              <div
                key={day.dayNumber}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-2xl border p-4",
                  day.attended
                    ? "border-success/40 bg-success/10"
                    : "border-white/10 bg-space-900/60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${day.accentColor}22`,
                      color: day.accentColor,
                    }}
                  >
                    <StudentSubjectIcon
                      name={day.iconName}
                      className="size-5"
                    />
                  </span>
                  {day.attended ? (
                    <CheckCircle2
                      className="size-6 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="size-6 text-space-600"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                    Day {day.dayNumber} · {formatDayShort(day.date)}
                  </p>
                  <p className="mt-1 font-heading text-[18px] font-semibold text-ink-50">
                    {day.subjectTitle}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      day.attended ? "text-success" : "text-ink-300"
                    )}
                  >
                    {day.attended ? "Attended!" : "Not checked off yet"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Friendly Google Classroom Reminder */}
        <GlassCard className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-400"
            >
              <GraduationCap className="size-7" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="type-h3 text-ink-50">
                Looking for homework, quizzes, or recordings?
              </h2>
              <p className="text-[18px] text-ink-300">
                Everything from class is waiting for you on Google Classroom!
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="student"
            trailingIcon={
              <ExternalLink className="size-5" aria-hidden="true" />
            }
            className="w-full text-[18px] sm:w-auto"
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
              Open Classroom
            </a>
          </Button>
        </GlassCard>
      </div>
    </StudentShell>
  );
}
