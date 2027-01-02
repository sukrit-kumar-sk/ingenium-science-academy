"use client";

import { useMemo, useState, type ComponentType } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  ArrowRight,
  Atom,
  Bot,
  CalendarDays,
  Compass,
  Dna,
  FlaskConical,
  HeartPulse,
  Layers,
  Leaf,
  Link2,
  Magnet,
  Mountain,
  Rocket,
  RotateCw,
  Sparkles,
  Telescope,
  Users,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  StatusBadge,
  SubjectPill,
} from "@/components/ui";
import { RegistrationCtaBanner } from "@/components/marketing/registration-cta-banner";
import {
  parseTeacherName,
  TeacherPlaceholderBadge,
} from "@/components/marketing/teacher-display";
import { SUBJECT_ASSETS } from "@/lib/assets";
import type {
  PublicCampSettings,
  PublicDivisionRecord,
  PublicSessionRecord,
  PublicSubjectRecord,
  PublicTeacherRecord,
} from "@/lib/supabase";
import { formatDayShort, SessionTimeRange } from "@/lib/time";
import { cn } from "@/lib/utils";

export interface CurriculumTimelineProps {
  settings: PublicCampSettings;
  totalSeatsLeft: number;
  subjects: PublicSubjectRecord[];
  divisions: PublicDivisionRecord[];
  teachers: PublicTeacherRecord[];
  sessions: PublicSessionRecord[];
  campTimeZone: string;
}

const SUBJECT_ICON_MAP: Record<
  string,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  Dna,
  FlaskConical,
  Magnet,
  Mountain,
  Telescope,
  HeartPulse,
  Atom,
  Bot,
  Leaf,
  Rocket,
};

const ASSET_ALT_BY_SLUG = new Map(
  SUBJECT_ASSETS.map((asset) => [asset.key as string, asset.alt])
);

const FLIP_EASE = [0.2, 0.8, 0.2, 1] as const;

function getTeacherInitials(name: string): string {
  const { displayName } = parseTeacherName(name);
  const parts = displayName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface FlipCardProps {
  subject: PublicSubjectRecord;
  pairedSubject: PublicSubjectRecord | null;
  teacher: PublicTeacherRecord | null;
  session: PublicSessionRecord | null;
  campTimeZone: string;
  isFlipped: boolean;
  isHighlighted: boolean;
  isPairedHighlight: boolean;
  onToggleFlip: () => void;
  onHoverChange: (hovered: boolean) => void;
  reducedMotion: boolean;
}

function CurriculumFlipCard({
  subject,
  pairedSubject,
  teacher,
  session,
  campTimeZone,
  isFlipped,
  isHighlighted,
  isPairedHighlight,
  onToggleFlip,
  onHoverChange,
  reducedMotion,
}: FlipCardProps) {
  const Icon = SUBJECT_ICON_MAP[subject.icon_name] ?? Sparkles;
  const accent = subject.accent_color || "#38D6F5";
  const dayDateLabel = formatDayShort(subject.date);
  const teacherInfo = teacher
    ? parseTeacherName(teacher.name)
    : { displayName: "TBA", isPlaceholder: false };
  const teacherName = teacherInfo.displayName;
  const imageAlt =
    ASSET_ALT_BY_SLUG.get(subject.slug) ??
    `${subject.title} stylized science illustration`;

  const cardSurfaceClass = cn(
    "relative flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-space-800/80 text-left backdrop-blur-xl transition-all duration-250",
    isPairedHighlight
      ? "border-gold-400/80 shadow-[0_0_28px_rgba(245,185,53,0.35)] ring-1 ring-cyan-400/50"
      : isHighlighted
        ? "border-cyan-400/70 shadow-glow-cyan"
        : "border-white/10 hover:border-cyan-400/40"
  );

  const frontContent = (
    <div className={cardSurfaceClass}>
      {/* 4px subject accent edge */}
      <div
        aria-hidden="true"
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: accent }}
      />

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Top row: Day pill + Week badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide"
            style={{
              backgroundColor: `color-mix(in srgb, ${accent} 16%, transparent)`,
              color: accent,
            }}
          >
            Day {subject.day_number} · {dayDateLabel}
          </span>
          <span className="rounded-full border border-white/10 bg-space-900/70 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-ink-300 uppercase">
            {subject.week === 1 ? "Discover" : "Apply"}
          </span>
        </div>

        {/* Pair connection pill when active */}
        {pairedSubject && (
          <div
            className={cn(
              "inline-flex items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-200",
              isPairedHighlight || isHighlighted
                ? "border-gold-400/50 bg-gold-500/15 text-gold-400 shadow-[0_0_12px_rgba(245,185,53,0.25)]"
                : "border-white/8 bg-space-900/50 text-ink-300"
            )}
          >
            <Link2 className="size-3 shrink-0" aria-hidden="true" />
            <span>
              {subject.week === 1 ? "Applies in" : "Builds on"} Day{" "}
              {pairedSubject.day_number}: {pairedSubject.title}
            </span>
          </div>
        )}

        {/* Subject illustration (ready Nano Banana WebP) OR crisp accent Lucide tile */}
        <div
          className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-white/8 bg-space-950/60"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, color-mix(in srgb, ${accent} 18%, transparent), transparent 72%)`,
          }}
        >
          {subject.image_url ? (
            <Image
              src={subject.image_url}
              alt={imageAlt}
              width={136}
              height={136}
              className="size-32 object-contain drop-shadow-[0_10px_22px_rgba(6,11,31,0.65)] transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute size-24 rounded-full border border-dashed opacity-35"
                style={{ borderColor: accent }}
              />
              <div
                className="relative flex size-16 items-center justify-center rounded-2xl border shadow-lg"
                style={{
                  backgroundColor: `color-mix(in srgb, ${accent} 16%, rgba(10,18,48,0.85))`,
                  borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`,
                  color: accent,
                }}
              >
                <Icon
                  className="size-8"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
            </div>
          )}
        </div>

        {/* Title & teaser */}
        <div className="space-y-1.5">
          <h3 className="font-heading text-xl font-bold text-ink-50">
            {subject.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-ink-300">
            {subject.description}
          </p>
        </div>

        {/* Teacher & division time */}
        <div className="mt-auto space-y-3 border-t border-white/8 pt-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar size="sm" goldRing>
              {teacher?.photo_url ? (
                <AvatarImage src={teacher.photo_url} alt={teacherName} />
              ) : null}
              <AvatarFallback>{getTeacherInitials(teacherName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate text-xs font-semibold text-ink-50">
                  {teacherName}
                </p>
                {teacherInfo.isPlaceholder && <TeacherPlaceholderBadge />}
              </div>
              <p className="text-[11px] text-ink-300">Lead Instructor</p>
            </div>
          </div>

          {session && (
            <div className="rounded-xl border border-white/8 bg-space-900/60 px-3 py-2 text-xs font-medium text-ink-50">
              <SessionTimeRange
                startsAt={session.starts_at}
                endsAt={session.ends_at}
                campTimeZone={campTimeZone}
                showIcon
              />
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-semibold text-cyan-400">
            <span>Click or press Enter to flip</span>
            <RotateCw
              className="size-3.5 transition-transform duration-200 group-hover:rotate-45"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const backContent = (
    <div
      className={cn(
        cardSurfaceClass,
        "border-cyan-400/45 bg-space-900/92 shadow-glow-cyan"
      )}
    >
      {/* 4px accent top edge */}
      <div
        aria-hidden="true"
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: accent }}
      />

      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className="text-[11px] font-semibold tracking-[0.12em] uppercase"
              style={{ color: accent }}
            >
              Day {subject.day_number} · {dayDateLabel}
            </p>
            <h3 className="font-heading text-lg font-bold text-ink-50">
              {subject.title}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-400">
            <RotateCw className="size-3" aria-hidden="true" />
            Front
          </span>
        </div>

        <div className="space-y-3 text-sm leading-relaxed">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-cyan-400 uppercase">
              What You&apos;ll Learn
            </p>
            <p className="text-ink-50/95">{subject.description}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-gold-400 uppercase">
              Real-World Application
            </p>
            <p className="text-ink-300">{subject.real_world_application}</p>
          </div>

          {session?.agenda && (
            <div className="space-y-1 rounded-xl border border-white/8 bg-space-800/75 p-3">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-cyan-400 uppercase">
                Session Agenda
              </p>
              <p className="text-xs leading-relaxed text-ink-300">
                {session.agenda}
              </p>
            </div>
          )}
        </div>

        <div className="mt-auto space-y-2.5 border-t border-white/8 pt-3">
          {session && (
            <div className="text-xs font-semibold text-ink-50">
              <SessionTimeRange
                startsAt={session.starts_at}
                endsAt={session.ends_at}
                campTimeZone={campTimeZone}
                showIcon
              />
            </div>
          )}

          {pairedSubject && (
            <p className="flex items-center gap-1.5 text-xs text-gold-400">
              <Link2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Paired with Day {pairedSubject.day_number}:{" "}
                {pairedSubject.title}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <button
      id={`curriculum-day-${subject.day_number}`}
      type="button"
      onClick={onToggleFlip}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onFocus={() => onHoverChange(true)}
      onBlur={() => onHoverChange(false)}
      aria-pressed={isFlipped}
      aria-label={`Day ${subject.day_number}: ${subject.title}. ${
        isFlipped
          ? "Showing mission details. Press to flip back to overview."
          : "Press to flip card for learning goals, real-world application, and session agenda."
      }`}
      className="group block w-full cursor-pointer rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
      style={reducedMotion ? undefined : { perspective: 1200 }}
    >
      {reducedMotion ? (
        <div className="grid">
          <div
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-200",
              isFlipped
                ? "pointer-events-none opacity-0"
                : "pointer-events-auto opacity-100"
            )}
            aria-hidden={isFlipped}
          >
            {frontContent}
          </div>
          <div
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-200",
              isFlipped
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            )}
            aria-hidden={!isFlipped}
          >
            {backContent}
          </div>
        </div>
      ) : (
        <motion.div
          className="grid w-full"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: FLIP_EASE }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="col-start-1 row-start-1"
            style={{ backfaceVisibility: "hidden" }}
            aria-hidden={isFlipped}
          >
            {frontContent}
          </div>
          <div
            className="col-start-1 row-start-1"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            aria-hidden={!isFlipped}
          >
            {backContent}
          </div>
        </motion.div>
      )}
    </button>
  );
}

export function CurriculumTimeline({
  settings,
  totalSeatsLeft,
  subjects,
  divisions,
  teachers,
  sessions,
  campTimeZone,
}: CurriculumTimelineProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [selectedDivisionId, setSelectedDivisionId] = useState<number>(
    divisions[0]?.id ?? 1
  );
  const [flippedIds, setFlippedIds] = useState<Record<number, boolean>>({});
  const [activeSubjectId, setActiveSubjectId] = useState<number | null>(null);

  const selectedDivision = useMemo(
    () =>
      divisions.find((division) => division.id === selectedDivisionId) ??
      divisions[0] ??
      null,
    [divisions, selectedDivisionId]
  );

  const teacherById = useMemo(
    () => new Map(teachers.map((teacher) => [teacher.id, teacher])),
    [teachers]
  );

  const subjectById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  );

  const sessionBySubjectId = useMemo(() => {
    const map = new Map<number, PublicSessionRecord>();
    for (const session of sessions) {
      if (session.division_id === selectedDivisionId) {
        map.set(session.subject_id, session);
      }
    }
    return map;
  }, [sessions, selectedDivisionId]);

  const week1Subjects = useMemo(
    () =>
      subjects
        .filter((subject) => subject.week === 1)
        .sort((a, b) => a.day_number - b.day_number),
    [subjects]
  );

  const week2Subjects = useMemo(
    () =>
      subjects
        .filter((subject) => subject.week === 2)
        .sort((a, b) => a.day_number - b.day_number),
    [subjects]
  );

  const activeSubject = activeSubjectId
    ? (subjectById.get(activeSubjectId) ?? null)
    : null;
  const activePairedId = activeSubject?.paired_subject_id ?? null;

  const sampleDivisionSession = useMemo(() => {
    for (const subject of week1Subjects) {
      const match = sessionBySubjectId.get(subject.id);
      if (match) return match;
    }
    return null;
  }, [week1Subjects, sessionBySubjectId]);

  const toggleCardFlip = (subjectId: number) => {
    setFlippedIds((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  const handleDotSelect = (subject: PublicSubjectRecord) => {
    setActiveSubjectId(subject.id);
    toggleCardFlip(subject.id);
    const el = document.getElementById(`curriculum-day-${subject.day_number}`);
    if (el) {
      el.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  const allFlipped =
    subjects.length > 0 && subjects.every((s) => Boolean(flippedIds[s.id]));

  const toggleFlipAll = () => {
    if (allFlipped) {
      setFlippedIds({});
      return;
    }
    const next: Record<number, boolean> = {};
    for (const s of subjects) {
      next[s.id] = true;
    }
    setFlippedIds(next);
  };

  return (
    <div className="space-y-12">
      {/* Division Filter Bar */}
      <div className="rounded-2xl p-4 glass-panel sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold tracking-[0.12em] text-cyan-400 uppercase">
              Choose Division to Preview Live Session Times
            </p>
            <Button
              variant="secondary"
              size="sm"
              leadingIcon={<RotateCw className="size-4" aria-hidden="true" />}
              onClick={toggleFlipAll}
              className="self-start sm:self-auto"
            >
              {allFlipped ? "Show all fronts" : "Flip all cards"}
            </Button>
          </div>

          <div
            role="group"
            aria-label="Filter schedule by division"
            className="grid grid-cols-1 gap-2.5 md:grid-cols-3"
          >
            {divisions.map((division) => {
              const selected = division.id === selectedDivisionId;
              return (
                <button
                  key={division.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedDivisionId(division.id)}
                  className={cn(
                    "inline-flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:justify-center",
                    selected
                      ? "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold"
                      : "border-white/10 bg-space-800/80 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
                  )}
                >
                  <span>{division.name}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      selected
                        ? "bg-space-950/15 text-space-950"
                        : "bg-space-950/50 text-ink-300"
                    )}
                  >
                    {division.recommended_grades}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedDivision && sampleDivisionSession && (
            <div className="flex flex-col gap-1.5 rounded-xl border border-cyan-400/25 bg-space-900/70 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-sm">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">
                  {selectedDivision.name} Daily Slot
                </span>
                <span className="font-semibold text-ink-50">
                  <SessionTimeRange
                    startsAt={sampleDivisionSession.starts_at}
                    endsAt={sampleDivisionSession.ends_at}
                    campTimeZone={campTimeZone}
                    showIcon
                  />
                </span>
              </div>
              <span className="text-xs text-ink-300">
                US Eastern Time (local time shown automatically outside ET)
              </span>
            </div>
          )}
        </div>

        {/* Interactive Pairing Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-4 text-xs text-ink-300">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="info">Discover ↔ Apply</StatusBadge>
            <span>
              Hover or focus any day to highlight how Week 1 concepts connect to
              Week 2 real-world missions.
            </span>
          </div>
          {activeSubject && activePairedId && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-gold-400">
              <Link2 className="size-3.5" aria-hidden="true" />
              Day {activeSubject.day_number} ({activeSubject.title}) ↔ Day{" "}
              {subjectById.get(activePairedId)?.day_number} (
              {subjectById.get(activePairedId)?.title})
            </span>
          )}
        </div>
      </div>

      {/* Desktop Horizontal 10-Day Orbit Timeline Strip (DESIGN.md §9.3) */}
      <div
        aria-label="10-day horizontal mission overview"
        className="hidden rounded-3xl p-6 glass-panel lg:block"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-cyan-400" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.14em] text-cyan-400 uppercase">
              Week 1 · Discover (Days 1–5)
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/12 px-3.5 py-1 text-xs font-semibold text-gold-400">
            <span>Discover</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
            <span>Apply</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-[0.14em] text-gold-400 uppercase">
              Week 2 · Apply (Days 6–10)
            </span>
            <Rocket className="size-4 text-gold-400" aria-hidden="true" />
          </div>
        </div>

        <div className="relative grid grid-cols-11 items-start gap-2 pt-2">
          {/* Animated cyan connector line behind dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] right-[4%] left-[4%] h-0.5 overflow-hidden rounded-full bg-white/10"
          >
            <motion.div
              className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 via-violet-500 to-gold-400"
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.85, ease: FLIP_EASE }}
            />
          </div>

          {week1Subjects.map((subject) => {
            const isSelf = activeSubjectId === subject.id;
            const isPair = activePairedId === subject.id;
            const accent = subject.accent_color || "#38D6F5";
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => handleDotSelect(subject)}
                onMouseEnter={() => setActiveSubjectId(subject.id)}
                onMouseLeave={() => setActiveSubjectId(null)}
                onFocus={() => setActiveSubjectId(subject.id)}
                onBlur={() => setActiveSubjectId(null)}
                className="group relative z-10 flex cursor-pointer flex-col items-center gap-2 rounded-xl px-1 py-1 text-center transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border-2 font-heading text-xs font-bold transition-all duration-200",
                    isSelf || isPair
                      ? "scale-125 border-gold-400 text-space-950 shadow-[0_0_18px_rgba(245,185,53,0.75)]"
                      : "border-space-950 text-space-950"
                  )}
                  style={{
                    backgroundColor: accent,
                    boxShadow:
                      isSelf || isPair
                        ? `0 0 20px ${accent}`
                        : `0 0 12px color-mix(in srgb, ${accent} 55%, transparent)`,
                  }}
                >
                  {subject.day_number}
                </span>
                <span className="text-[11px] font-medium text-ink-300">
                  {formatDayShort(subject.date)}
                </span>
                <span
                  className={cn(
                    "line-clamp-2 text-xs font-semibold transition-colors",
                    isSelf || isPair
                      ? "text-gold-400"
                      : "text-ink-50 group-hover:text-cyan-400"
                  )}
                >
                  {subject.title}
                </span>
              </button>
            );
          })}

          {/* Center Discover -> Apply arrow node */}
          <div className="relative z-10 flex flex-col items-center justify-center pt-1">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-full border border-gold-400/50 bg-space-900 text-gold-400 shadow-glow-gold"
            >
              <ArrowRight className="size-4" />
            </span>
          </div>

          {week2Subjects.map((subject) => {
            const isSelf = activeSubjectId === subject.id;
            const isPair = activePairedId === subject.id;
            const accent = subject.accent_color || "#38D6F5";
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => handleDotSelect(subject)}
                onMouseEnter={() => setActiveSubjectId(subject.id)}
                onMouseLeave={() => setActiveSubjectId(null)}
                onFocus={() => setActiveSubjectId(subject.id)}
                onBlur={() => setActiveSubjectId(null)}
                className="group relative z-10 flex cursor-pointer flex-col items-center gap-2 rounded-xl px-1 py-1 text-center transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border-2 font-heading text-xs font-bold transition-all duration-200",
                    isSelf || isPair
                      ? "scale-125 border-gold-400 text-space-950 shadow-[0_0_18px_rgba(245,185,53,0.75)]"
                      : "border-space-950 text-space-950"
                  )}
                  style={{
                    backgroundColor: accent,
                    boxShadow:
                      isSelf || isPair
                        ? `0 0 20px ${accent}`
                        : `0 0 12px color-mix(in srgb, ${accent} 55%, transparent)`,
                  }}
                >
                  {subject.day_number}
                </span>
                <span className="text-[11px] font-medium text-ink-300">
                  {formatDayShort(subject.date)}
                </span>
                <span
                  className={cn(
                    "line-clamp-2 text-xs font-semibold transition-colors",
                    isSelf || isPair
                      ? "text-gold-400"
                      : "text-ink-50 group-hover:text-cyan-400"
                  )}
                >
                  {subject.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* WEEK 1 · DISCOVER */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="type-eyebrow">Week 1 · Discover</p>
            <h2 className="type-h2 text-ink-50">
              Build Core Scientific Foundations
            </h2>
            <p className="max-w-prose text-base text-ink-300">
              Five interactive explorations into how living systems, molecules,
              forces, planets, and distant stars work.
            </p>
          </div>
          <SubjectPill accentColor="#38D6F5">
            Days 1–5 · Core Science
          </SubjectPill>
        </div>

        {/* Vertical mobile rail (< lg) & spacious 3-col grid on desktop */}
        <div className="relative pl-8 lg:pl-0">
          {/* Vertical cyan connector line on mobile/tablet */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-3 w-0.5 bg-gradient-to-b from-cyan-400 via-violet-500/70 to-gold-400/70 lg:hidden"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {week1Subjects.map((subject) => {
              const pairedSubject = subject.paired_subject_id
                ? (subjectById.get(subject.paired_subject_id) ?? null)
                : null;
              const teacher = subject.teacher_id
                ? (teacherById.get(subject.teacher_id) ?? null)
                : null;
              const session = sessionBySubjectId.get(subject.id) ?? null;
              const accent = subject.accent_color || "#38D6F5";

              return (
                <div key={subject.id} className="relative flex">
                  {/* Mobile timeline dot */}
                  <span
                    aria-hidden="true"
                    className="absolute top-7 -left-[29px] flex size-4 items-center justify-center rounded-full border-2 border-space-950 lg:hidden"
                    style={{
                      backgroundColor: accent,
                      boxShadow: `0 0 12px ${accent}`,
                    }}
                  />
                  <CurriculumFlipCard
                    subject={subject}
                    pairedSubject={pairedSubject}
                    teacher={teacher}
                    session={session}
                    campTimeZone={campTimeZone}
                    isFlipped={Boolean(flippedIds[subject.id])}
                    isHighlighted={activeSubjectId === subject.id}
                    isPairedHighlight={activePairedId === subject.id}
                    onToggleFlip={() => toggleCardFlip(subject.id)}
                    onHoverChange={(hovered) =>
                      setActiveSubjectId(hovered ? subject.id : null)
                    }
                    reducedMotion={shouldReduceMotion}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Discover -> Apply Bridge */}
      <div className="flex items-center justify-center">
        <div className="glass-border relative inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-space-800/80 px-6 py-3 text-sm font-semibold text-ink-50 backdrop-blur-xl">
          <span className="text-cyan-400">Week 1 · Discover</span>
          <ArrowRight className="size-4 text-gold-400" aria-hidden="true" />
          <span className="text-ink-300">Weekend Recharge</span>
          <ArrowRight className="size-4 text-gold-400" aria-hidden="true" />
          <span className="text-gold-400">Week 2 · Apply to Real Life</span>
        </div>
      </div>

      {/* WEEK 2 · APPLY */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-sans text-[13px] font-semibold tracking-[0.12em] text-gold-400 uppercase">
              Week 2 · Apply
            </p>
            <h2 className="type-h2 text-ink-50">
              See Science Solve Real-World Challenges
            </h2>
            <p className="max-w-prose text-base text-ink-300">
              Every Week 2 mission pairs directly with a Week 1 subject—turning
              theory into medicine, sustainable materials, robotics, climate
              action, and spaceflight.
            </p>
          </div>
          <SubjectPill accentColor="#F5B935">
            Days 6–10 · Real-World Missions
          </SubjectPill>
        </div>

        <div className="relative pl-8 lg:pl-0">
          {/* Vertical gold-to-cyan connector line on mobile/tablet */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-3 w-0.5 bg-gradient-to-b from-gold-400 via-cyan-400/70 to-violet-500/70 lg:hidden"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {week2Subjects.map((subject) => {
              const pairedSubject = subject.paired_subject_id
                ? (subjectById.get(subject.paired_subject_id) ?? null)
                : null;
              const teacher = subject.teacher_id
                ? (teacherById.get(subject.teacher_id) ?? null)
                : null;
              const session = sessionBySubjectId.get(subject.id) ?? null;
              const accent = subject.accent_color || "#F5B935";

              return (
                <div key={subject.id} className="relative flex">
                  {/* Mobile timeline dot */}
                  <span
                    aria-hidden="true"
                    className="absolute top-7 -left-[29px] flex size-4 items-center justify-center rounded-full border-2 border-space-950 lg:hidden"
                    style={{
                      backgroundColor: accent,
                      boxShadow: `0 0 12px ${accent}`,
                    }}
                  />
                  <CurriculumFlipCard
                    subject={subject}
                    pairedSubject={pairedSubject}
                    teacher={teacher}
                    session={session}
                    campTimeZone={campTimeZone}
                    isFlipped={Boolean(flippedIds[subject.id])}
                    isHighlighted={activeSubjectId === subject.id}
                    isPairedHighlight={activePairedId === subject.id}
                    onToggleFlip={() => toggleCardFlip(subject.id)}
                    onHoverChange={(hovered) =>
                      setActiveSubjectId(hovered ? subject.id : null)
                    }
                    reducedMotion={shouldReduceMotion}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom quick info strip */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl p-6 glass-panel sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-sm font-semibold text-ink-50">
              No Supply Lists Needed
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-300">
              100% live virtual discussions, visual models, and optional
              activities on Google Classroom—zero kits or home experiments
              required.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
            <Layers className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-sm font-semibold text-ink-50">
              Tailored by Division
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-300">
              Everyone shares the same daily theme while enjoying age-matched
              pacing, live Q&amp;A, and division-specific homework and quizzes
              on Google Classroom.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-sm font-semibold text-ink-50">
              Google Classroom + Attendance
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-300">
              Private Meet and Classroom links unlock after staff approval.
              Homework, materials, feedback, and recordings live on Google
              Classroom; attendance and certificates live here.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom CTA (aligned with hero registration window state) */}
      <RegistrationCtaBanner
        settings={settings}
        totalSeatsLeft={totalSeatsLeft}
        variant="band"
        secondaryHref="/faq"
        secondaryLabel="Read Camp FAQs"
        showDonateLink={false}
        className="pt-2"
      />
    </div>
  );
}
