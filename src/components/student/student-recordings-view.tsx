"use client";

import Image from "next/image";
import { ExternalLink, PlayCircle, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/layout";
import { Button, GlassCard, StatusBadge, toast } from "@/components/ui";
import type { StudentDashboardData } from "@/lib/student";
import { formatDayShort, SessionTimeRange } from "@/lib/time";
import { StudentShell } from "./student-shell";
import { StudentSubjectIcon } from "./subject-icon";

export interface StudentRecordingsViewProps {
  data: StudentDashboardData;
}

/**
 * Kid-first Student Recordings Page (DESIGN.md §9.7 & J10):
 * "Missed a class?" cards with Nano Banana subject art, date/ET+local time,
 * and big >=56px Watch Recording buttons (links strictly from secure RPC).
 */
export function StudentRecordingsView({ data }: StudentRecordingsViewProps) {
  const pendingHomeworkCount = data.homework.filter(
    (h) => h.status === "not_started" || h.status === "draft"
  ).length;

  const handleWatchClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string | null
  ) => {
    if (!href || href.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Private class recordings unlock automatically after staff post them in Supabase!"
      );
    }
  };

  return (
    <StudentShell
      isPreview={data.isPreview}
      pendingHomeworkCount={pendingHomeworkCount}
      header={
        <div>
          <p className="type-eyebrow">{data.divisionName}</p>
          <h1 className="type-h1 mt-1 text-ink-50">
            Missed a Class? Watch Recordings!
          </h1>
          <p className="mt-1 text-[18px] text-ink-300">
            Replay any past lesson whenever you want — recordings are shared
            privately for approved campers only.
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/8 px-4 py-3 text-base text-ink-300">
          <ShieldCheck
            className="size-5 shrink-0 text-cyan-400"
            aria-hidden="true"
          />
          <span>
            Please keep recording links private to your family and never share
            them publicly.
          </span>
        </div>

        {data.recordings.length === 0 ? (
          <EmptyState
            variant="homework"
            title="No recordings posted yet!"
            description="After each live session finishes, your instructor posts the class replay right here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {data.recordings.map((rec) => (
              <GlassCard
                key={rec.sessionId}
                className="flex flex-col justify-between gap-5 p-6"
              >
                <div className="flex items-start gap-4">
                  {rec.imageUrl ? (
                    <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-space-900/75 p-2">
                      <Image
                        src={rec.imageUrl}
                        alt={`${rec.subjectTitle} recording illustration`}
                        width={88}
                        height={88}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-flex size-20 shrink-0 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${rec.accentColor}22`,
                        color: rec.accentColor,
                      }}
                    >
                      <StudentSubjectIcon
                        name={rec.iconName}
                        className="size-10"
                      />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={rec.week === 1 ? "info" : "gold"}>
                        Day {rec.dayNumber} · {formatDayShort(rec.date)}
                      </StatusBadge>
                    </div>
                    <h2 className="type-h3 mt-2 text-ink-50">
                      {rec.subjectTitle}
                    </h2>
                    <p className="mt-1 text-base text-ink-300">
                      with {rec.teacherName}
                    </p>
                    <div className="mt-2 text-base text-ink-300">
                      <SessionTimeRange
                        startsAt={rec.startsAt}
                        endsAt={rec.endsAt}
                        campTimeZone={data.campSettings.timezone}
                        showIcon
                      />
                    </div>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="student"
                  leadingIcon={
                    <PlayCircle className="size-6" aria-hidden="true" />
                  }
                  trailingIcon={
                    <ExternalLink className="size-5" aria-hidden="true" />
                  }
                  className="w-full text-[18px]"
                  asChild
                >
                  <a
                    href={rec.recordingLink ?? "#preview-recording"}
                    target={
                      rec.recordingLink && !rec.recordingLink.startsWith("#")
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      rec.recordingLink && !rec.recordingLink.startsWith("#")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    onClick={(e) => handleWatchClick(e, rec.recordingLink)}
                  >
                    Watch Recording
                  </a>
                </Button>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </StudentShell>
  );
}
