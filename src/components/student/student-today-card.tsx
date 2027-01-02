"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Circle,
  ExternalLink,
  GraduationCap,
  Rocket,
  Video,
} from "lucide-react";
import { FlipCountdown } from "@/components/marketing/flip-countdown";
import { Button, FeaturedCard, StatusBadge, toast } from "@/components/ui";
import type {
  StudentPhaseState,
  StudentSessionScheduleItem,
} from "@/lib/student";
import { formatDayShort, SessionTimeRange } from "@/lib/time";
import { StudentSubjectIcon } from "./subject-icon";

const GET_READY_STORAGE_KEY = "ingenium_student_get_ready_v1";

const GET_READY_ITEMS = [
  {
    id: "audio",
    label: "Test your speakers and microphone",
    detail: "Make sure you can hear your teacher loud and clear!",
  },
  {
    id: "classroom",
    label: "Open Google Classroom",
    detail:
      "Homework, quizzes, class materials, and recordings are all posted there!",
  },
  {
    id: "bookmark",
    label: "Bookmark Mission Control",
    detail:
      "One click brings you to Join Class, Attendance, and your Certificate.",
  },
] as const;

export interface StudentTodayCardProps {
  phaseState: StudentPhaseState;
  timezone: string;
  classroomLink: string | null;
  classroomCode?: string | null;
  attendedCount: number;
  totalSessions: number;
  certificateEligible: boolean;
  isPreview: boolean;
}

function SubjectArtwork({ session }: { session: StudentSessionScheduleItem }) {
  if (session.imageUrl) {
    return (
      <div className="relative flex size-32 shrink-0 items-center justify-center rounded-3xl border border-white/12 bg-space-900/75 p-2.5 sm:size-40">
        <Image
          src={session.imageUrl}
          alt={`${session.subjectTitle} mission illustration`}
          width={150}
          height={150}
          priority
          className="h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(6,11,31,0.65)]"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex size-28 shrink-0 items-center justify-center rounded-3xl border border-white/12 sm:size-36"
      style={{
        backgroundColor: `${session.accentColor}22`,
        color: session.accentColor,
      }}
    >
      <StudentSubjectIcon name={session.iconName} className="size-14" />
    </div>
  );
}

/**
 * Giant kid-first Today Card:
 * Handles all 5 camp states with giant Open Google Classroom & Join Class buttons.
 */
export function StudentTodayCard({
  phaseState,
  timezone,
  classroomLink,
  classroomCode,
  attendedCount,
  totalSessions,
  certificateEligible,
  isPreview,
}: StudentTodayCardProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(GET_READY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            setCheckedIds(
              parsed.filter((v): v is string => typeof v === "string")
            );
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const toggleReadyItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(
          GET_READY_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string | null,
    label: string
  ) => {
    if (!href || href.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        `Preview Mode: Your real ${label} link unlocks automatically once camp staff share it!`
      );
    }
  };

  const { phase, activeSession, nextSession, countdownTargetIso } = phaseState;

  // 1. BEFORE CAMP: Countdown + interactive Get Ready Checklist + Classroom CTA
  if (phase === "before_camp") {
    return (
      <FeaturedCard className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge variant="info" dot>
            Countdown to Liftoff
          </StatusBadge>
          {nextSession && (
            <span className="text-base font-medium text-cyan-400">
              First Class: Day 1 · {nextSession.subjectTitle}
            </span>
          )}
        </div>

        <h2 className="type-h1 mt-4 text-ink-50">
          Camp starts <span className="text-gold-gradient">soon!</span>
        </h2>
        <p className="mt-2 max-w-prose text-[18px] leading-relaxed text-ink-300">
          Get ready for science! Check off these 3 easy steps before Day 1.
        </p>

        {countdownTargetIso && (
          <FlipCountdown
            targetIso={countdownTargetIso}
            label="until Day 1 begins"
            className="mt-6"
          />
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="student"
            leadingIcon={
              <GraduationCap className="size-6" aria-hidden="true" />
            }
            trailingIcon={
              <ExternalLink className="size-5" aria-hidden="true" />
            }
            className="min-h-[60px] text-[20px] shadow-glow-gold"
            asChild
          >
            <a
              href={classroomLink ?? "#preview-classroom"}
              target={
                classroomLink && !classroomLink.startsWith("#")
                  ? "_blank"
                  : undefined
              }
              rel={
                classroomLink && !classroomLink.startsWith("#")
                  ? "noopener noreferrer"
                  : undefined
              }
              onClick={(e) =>
                handleLinkClick(e, classroomLink, "Google Classroom")
              }
            >
              Open Google Classroom
            </a>
          </Button>
          {classroomCode && (
            <span className="rounded-xl border border-gold-500/35 bg-space-900/75 px-4 py-3 font-mono text-base font-bold text-gold-400">
              Code: {classroomCode}
            </span>
          )}
        </div>

        <div className="mt-7">
          <h3 className="font-heading text-xl font-semibold text-ink-50">
            Get Ready Checklist
          </h3>
          <ul className="mt-3 space-y-3">
            {GET_READY_ITEMS.map((item) => {
              const done = checkedIds.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleReadyItem(item.id)}
                    aria-pressed={done}
                    className="flex min-h-[60px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-space-900/75 px-4 py-3.5 text-left transition-colors hover:border-cyan-400/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    {done ? (
                      <CheckCircle2
                        className="size-7 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="size-7 shrink-0 text-cyan-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={
                          done
                            ? "font-heading text-[18px] font-semibold text-ink-300 line-through"
                            : "font-heading text-[18px] font-semibold text-ink-50"
                        }
                      >
                        {item.label}
                      </p>
                      <p className="text-base text-ink-300">{item.detail}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </FeaturedCard>
    );
  }

  // 2. AFTER CAMP: Camp Complete Celebration!
  if (phase === "after_camp") {
    const certHref = isPreview
      ? "/student/badges?preview=1"
      : "/student/badges";
    const downloadHref = isPreview
      ? "/api/certificate/preview?preview=1"
      : "/api/certificate/me";
    return (
      <FeaturedCard className="p-6 text-center sm:p-10">
        <div className="mx-auto mb-4 inline-flex size-20 items-center justify-center rounded-3xl border border-gold-500/45 bg-gold-500/15 text-gold-400 shadow-glow-gold">
          <Award className="size-10" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <div className="flex justify-center">
          <StatusBadge variant="gold" dot>
            Camp Complete
          </StatusBadge>
        </div>

        <h2 className="type-h1 mt-4 text-ink-50">
          Great Job, <span className="text-gold-gradient">Scientist!</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[18px] leading-relaxed text-ink-300">
          You attended{" "}
          <strong className="text-gold-400">
            {attendedCount} of {totalSessions}
          </strong>{" "}
          live science classes!
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {(certificateEligible || isPreview) && (
            <Button
              variant="primary"
              size="student"
              leadingIcon={<Award className="size-6" aria-hidden="true" />}
              trailingIcon={
                <ExternalLink className="size-5" aria-hidden="true" />
              }
              className="min-h-[60px] text-[20px]"
              asChild
            >
              <a href={downloadHref} target="_blank" rel="noopener noreferrer">
                Download Certificate (PDF)
              </a>
            </Button>
          )}

          <Button
            variant="secondary"
            size="student"
            leadingIcon={
              <GraduationCap className="size-5" aria-hidden="true" />
            }
            className="min-h-[56px] text-[18px]"
            asChild
          >
            <Link href={certHref}>View Certificate &amp; Attendance</Link>
          </Button>
        </div>
      </FeaturedCard>
    );
  }

  // 3. WEEKEND RECHARGE (Between Week 1 Discover & Week 2 Apply)
  if (phase === "weekend") {
    return (
      <FeaturedCard className="p-6 sm:p-8">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
          {nextSession && <SubjectArtwork session={nextSession} />}

          <div className="min-w-0 flex-1">
            <StatusBadge variant="gold" dot>
              Weekend Break · Week 1 Done!
            </StatusBadge>
            <h2 className="type-h1 mt-3 text-ink-50">
              Week 2: <span className="text-gold-gradient">Apply</span> Starts
              Monday!
            </h2>
            <p className="mt-2.5 text-[18px] leading-relaxed text-ink-300">
              Awesome job finishing Week 1! Visit Google Classroom anytime to
              catch up on recordings or homework — Monday we start{" "}
              <strong className="text-ink-50">
                {nextSession?.subjectTitle ?? "Week 2"}
              </strong>
              .
            </p>

            {countdownTargetIso && (
              <FlipCountdown
                targetIso={countdownTargetIso}
                label="until Week 2 begins"
                className="mt-5"
              />
            )}

            <div className="mt-5">
              <Button
                variant="primary"
                size="student"
                leadingIcon={
                  <GraduationCap className="size-6" aria-hidden="true" />
                }
                trailingIcon={
                  <ExternalLink className="size-5" aria-hidden="true" />
                }
                className="min-h-[56px] text-[18px]"
                asChild
              >
                <a
                  href={classroomLink ?? "#preview-classroom"}
                  target={
                    classroomLink && !classroomLink.startsWith("#")
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    classroomLink && !classroomLink.startsWith("#")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={(e) =>
                    handleLinkClick(e, classroomLink, "Google Classroom")
                  }
                >
                  Open Google Classroom
                </a>
              </Button>
            </div>
          </div>
        </div>
      </FeaturedCard>
    );
  }

  // 4. LIVE NOW & BETWEEN SESSIONS (Giant Classroom + Meet CTA Card!)
  const session = activeSession ?? nextSession;
  const isLive = phase === "live_now";
  const meetHref = session?.meetLink ?? null;
  const effectiveClassroomHref = session?.classroomLink ?? classroomLink;

  return (
    <FeaturedCard className="p-6 sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        {session && <SubjectArtwork session={session} />}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {isLive ? (
              <StatusBadge variant="live" dot>
                LIVE NOW
              </StatusBadge>
            ) : (
              <StatusBadge variant="info" dot>
                Up Next
              </StatusBadge>
            )}
            {session && (
              <span className="font-heading text-base font-semibold tracking-[0.06em] text-cyan-400 uppercase">
                Day {session.dayNumber} · {formatDayShort(session.date)}
              </span>
            )}
          </div>

          <h2 className="type-h1 mt-3 text-ink-50">
            {session?.subjectTitle ?? "Today's Science Class"}
          </h2>

          {session && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[18px] text-ink-300">
              <span>with {session.teacherName}</span>
              <span aria-hidden="true" className="text-space-600">
                ·
              </span>
              <SessionTimeRange
                startsAt={session.startsAt}
                endsAt={session.endsAt}
                campTimeZone={timezone}
                showIcon
                className="text-ink-50"
              />
            </div>
          )}

          {session?.agenda && (
            <p className="mt-3 max-w-prose text-[18px] leading-relaxed text-ink-300">
              {session.agenda}
            </p>
          )}

          {!isLive && countdownTargetIso && (
            <FlipCountdown
              targetIso={countdownTargetIso}
              label="starts in"
              className="mt-5"
            />
          )}

          {/* GIANT Kid-First Action Buttons (>= 56px–60px tall, 18px–20px text) */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              variant="primary"
              size="student"
              leadingIcon={
                <GraduationCap className="size-6" aria-hidden="true" />
              }
              trailingIcon={
                <ExternalLink className="size-5" aria-hidden="true" />
              }
              className="min-h-[60px] w-full text-[20px] shadow-glow-gold sm:w-auto sm:min-w-[260px]"
              asChild
            >
              <a
                href={effectiveClassroomHref ?? "#preview-classroom"}
                target={
                  effectiveClassroomHref &&
                  !effectiveClassroomHref.startsWith("#")
                    ? "_blank"
                    : undefined
                }
                rel={
                  effectiveClassroomHref &&
                  !effectiveClassroomHref.startsWith("#")
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={(e) =>
                  handleLinkClick(e, effectiveClassroomHref, "Google Classroom")
                }
              >
                Open Google Classroom
              </a>
            </Button>

            <Button
              variant="secondary"
              size="student"
              leadingIcon={<Video className="size-6" aria-hidden="true" />}
              trailingIcon={
                <ExternalLink className="size-5" aria-hidden="true" />
              }
              className="min-h-[60px] w-full text-[18px] sm:w-auto"
              asChild
            >
              <a
                href={meetHref ?? "#preview-meet"}
                target={
                  meetHref && !meetHref.startsWith("#") ? "_blank" : undefined
                }
                rel={
                  meetHref && !meetHref.startsWith("#")
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={(e) => handleLinkClick(e, meetHref, "Google Meet")}
              >
                {isLive ? "Join Class (Meet) NOW" : "Join Class (Meet)"}
              </a>
            </Button>
          </div>

          {!isLive && (
            <p className="mt-3 flex items-center gap-2 text-base text-ink-300">
              <Rocket
                className="size-4 shrink-0 text-gold-400"
                aria-hidden="true"
              />
              <span>
                Homework, quizzes, materials, and recordings are all on Google
                Classroom!
              </span>
            </p>
          )}
        </div>
      </div>
    </FeaturedCard>
  );
}
