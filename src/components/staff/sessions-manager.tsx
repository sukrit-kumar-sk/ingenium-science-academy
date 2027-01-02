"use client";

import { useMemo, useState } from "react";
import { BookOpen, Film, Pencil, Plus, ShieldCheck, Video } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import {
  Button,
  Field,
  GlassCard,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import {
  upsertSessionAction,
  type StaffDivisionRecord,
  type StaffSessionRecord,
  type StaffSubjectRecord,
} from "@/lib/staff";
import {
  CAMP_TIMEZONE,
  formatDayShort,
  formatEasternTimeRange,
} from "@/lib/time";
import { sessionUpsertSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface SessionsManagerProps {
  initialSessions: StaffSessionRecord[];
  subjects: StaffSubjectRecord[];
  divisions: StaffDivisionRecord[];
  campYear: number;
  timezone: string;
}

interface SessionEditorState {
  id?: number;
  subject_id: number;
  division_id: number;
  startsLocal: string;
  endsLocal: string;
  agenda: string;
  meet_link: string;
  classroom_link: string;
  recording_link: string;
}

function isoToEasternLocalInput(iso: string, tz: string): string {
  try {
    return formatInTimeZone(
      new Date(iso),
      tz || CAMP_TIMEZONE,
      "yyyy-MM-dd'T'HH:mm"
    );
  } catch {
    return "2027-07-12T09:30";
  }
}

/**
 * Converts a YYYY-MM-DDTHH:mm string from the staff Eastern-time editor to
 * an ISO timestamp pinned to US Eastern Daylight Time (-04:00 for July camp).
 */
function easternLocalInputToIso(localVal: string): string {
  if (!localVal) return "";
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(localVal)) return localVal;
  return `${localVal}:00-04:00`;
}

/**
 * Staff Sessions Manager (DESIGN.md §9.10 & J8):
 * Day x Division matrix displaying Eastern session times, agenda, and private
 * Meet/Classroom/Recording readiness badges + right slide-over Sheet editor.
 */
export function SessionsManager({
  initialSessions,
  subjects,
  divisions,
  campYear,
  timezone,
}: SessionsManagerProps) {
  const [sessions, setSessions] =
    useState<StaffSessionRecord[]>(initialSessions);
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [weekFilter, setWeekFilter] = useState<"all" | "1" | "2">("all");
  const [editor, setEditor] = useState<SessionEditorState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const sessionMap = useMemo(() => {
    const map = new Map<string, StaffSessionRecord>();
    for (const s of sessions) {
      map.set(`${s.subject_id}:${s.division_id}`, s);
    }
    return map;
  }, [sessions]);

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );
  const divisionById = useMemo(
    () => new Map(divisions.map((d) => [d.id, d])),
    [divisions]
  );

  const visibleSubjects = useMemo(
    () =>
      [...subjects]
        .filter((s) => weekFilter === "all" || String(s.week) === weekFilter)
        .sort((a, b) => a.day_number - b.day_number),
    [subjects, weekFilter]
  );

  const visibleDivisions = useMemo(
    () =>
      divisions.filter(
        (d) => divisionFilter === "all" || String(d.id) === divisionFilter
      ),
    [divisions, divisionFilter]
  );

  const openEditor = (
    subject: StaffSubjectRecord,
    division: StaffDivisionRecord
  ) => {
    const existing = sessionMap.get(`${subject.id}:${division.id}`);
    setFieldErrors({});
    if (existing) {
      setEditor({
        id: existing.id,
        subject_id: subject.id,
        division_id: division.id,
        startsLocal: isoToEasternLocalInput(existing.starts_at, timezone),
        endsLocal: isoToEasternLocalInput(existing.ends_at, timezone),
        agenda: existing.agenda ?? "",
        meet_link: existing.meet_link ?? "",
        classroom_link: existing.classroom_link ?? "",
        recording_link: existing.recording_link ?? "",
      });
    } else {
      setEditor({
        subject_id: subject.id,
        division_id: division.id,
        startsLocal: `${subject.date}T09:30`,
        endsLocal: `${subject.date}T10:30`,
        agenda: "",
        meet_link: "",
        classroom_link: division.classroom_link ?? "",
        recording_link: "",
      });
    }
  };

  const handleSave = async () => {
    if (!editor) return;
    setFieldErrors({});

    const payload = {
      id: editor.id,
      camp_year: campYear,
      subject_id: editor.subject_id,
      division_id: editor.division_id,
      starts_at: easternLocalInputToIso(editor.startsLocal),
      ends_at: easternLocalInputToIso(editor.endsLocal),
      agenda: editor.agenda.trim() === "" ? null : editor.agenda.trim(),
      meet_link:
        editor.meet_link.trim() === "" ? null : editor.meet_link.trim(),
      classroom_link:
        editor.classroom_link.trim() === ""
          ? null
          : editor.classroom_link.trim(),
      recording_link:
        editor.recording_link.trim() === ""
          ? null
          : editor.recording_link.trim(),
    };

    const parsed = sessionUpsertSchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setSaving(true);
    const result = await upsertSessionAction(payload);
    setSaving(false);

    if (!result.ok) {
      if (result.fieldErrors) {
        const errs: Record<string, string> = {};
        Object.entries(result.fieldErrors).forEach(([k, v]) => {
          if (v) errs[k] = v;
        });
        setFieldErrors(errs);
      }
      toast.error(result.error);
      return;
    }

    const savedId = result.data?.id ?? editor.id ?? Date.now();
    const updated: StaffSessionRecord = {
      id: savedId,
      camp_year: campYear,
      subject_id: parsed.data.subject_id,
      division_id: parsed.data.division_id,
      starts_at: parsed.data.starts_at,
      ends_at: parsed.data.ends_at,
      agenda: parsed.data.agenda,
      meet_link: parsed.data.meet_link,
      classroom_link: parsed.data.classroom_link,
      recording_link: parsed.data.recording_link,
    };

    setSessions((prev) => {
      const exists = prev.some(
        (s) =>
          s.subject_id === updated.subject_id &&
          s.division_id === updated.division_id
      );
      if (exists) {
        return prev.map((s) =>
          s.subject_id === updated.subject_id &&
          s.division_id === updated.division_id
            ? updated
            : s
        );
      }
      return [...prev, updated];
    });

    toast.success(result.message);
    setEditor(null);
  };

  const editorSubject = editor ? subjectById.get(editor.subject_id) : null;
  const editorDivision = editor ? divisionById.get(editor.division_id) : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Privacy Reminder + Filters */}
      <GlassCard className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-2.5 rounded-xl border border-cyan-400/25 bg-cyan-400/8 px-3.5 py-2.5 text-xs text-ink-300">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-cyan-400"
            aria-hidden="true"
          />
          <span>
            <strong className="text-ink-50">Private Link Protection:</strong>{" "}
            Google Classroom and Google Meet links saved here are strictly
            staff-only and delivered exclusively to logged-in, approved
            students. Post class recordings, homework, quizzes, and materials
            directly inside Google Classroom.
          </span>
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter by division"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setDivisionFilter("all")}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                divisionFilter === "all"
                  ? "border-cyan-400 bg-cyan-400/15 text-cyan-400"
                  : "border-white/10 bg-space-900/60 text-ink-300 hover:text-ink-50"
              )}
            >
              All Divisions
            </button>
            {divisions.map((div) => (
              <button
                key={div.id}
                type="button"
                onClick={() => setDivisionFilter(String(div.id))}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  divisionFilter === String(div.id)
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-400"
                    : "border-white/10 bg-space-900/60 text-ink-300 hover:text-ink-50"
                )}
              >
                {div.name}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter by week"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { value: "all", label: "All 10 Days" },
                { value: "1", label: "Week 1 · Discover" },
                { value: "2", label: "Week 2 · Apply" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setWeekFilter(opt.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  weekFilter === opt.value
                    ? "border-gold-500 bg-gold-500/15 text-gold-400"
                    : "border-white/10 bg-space-900/60 text-ink-300 hover:text-ink-50"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Day x Division Session Cards */}
      <div className="flex flex-col gap-4">
        {visibleSubjects.map((subject) => (
          <GlassCard key={subject.id} className="overflow-hidden p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ backgroundColor: subject.accent_color }}
                />
                <h2 className="font-heading text-base font-semibold text-ink-50">
                  Day {subject.day_number} · {subject.title}
                </h2>
                <span className="text-xs text-ink-300">
                  {formatDayShort(subject.date)}
                </span>
              </div>
              <StatusBadge variant={subject.week === 1 ? "info" : "gold"}>
                Week {subject.week}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {visibleDivisions.map((div) => {
                const sess = sessionMap.get(`${subject.id}:${div.id}`);
                return (
                  <div
                    key={`${subject.id}-${div.id}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-space-900/70 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-heading text-sm font-semibold text-ink-50">
                          {div.name}
                        </p>
                        <span className="text-[11px] text-cyan-400">
                          {div.recommended_grades}
                        </span>
                      </div>

                      {sess ? (
                        <>
                          <p className="mt-1.5 text-xs font-medium text-gold-400">
                            {formatEasternTimeRange(
                              sess.starts_at,
                              sess.ends_at,
                              timezone
                            )}
                          </p>
                          <p className="mt-1.5 line-clamp-2 text-xs text-ink-300">
                            {sess.agenda ?? "No session agenda added yet."}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <StatusBadge
                              variant={sess.classroom_link ? "info" : "neutral"}
                            >
                              <BookOpen className="size-3" aria-hidden="true" />
                              Classroom
                            </StatusBadge>
                            <StatusBadge
                              variant={sess.meet_link ? "approved" : "neutral"}
                            >
                              <Video className="size-3" aria-hidden="true" />
                              Meet
                            </StatusBadge>
                            {sess.recording_link && (
                              <StatusBadge variant="gold">
                                <Film className="size-3" aria-hidden="true" />
                                Backup Link
                              </StatusBadge>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="mt-2 text-xs text-ink-500">
                          No live session scheduled yet for this division.
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      variant={sess ? "secondary" : "primary"}
                      size="sm"
                      onClick={() => openEditor(subject, div)}
                      leadingIcon={
                        sess ? (
                          <Pencil className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="size-3.5" aria-hidden="true" />
                        )
                      }
                      className="w-full"
                    >
                      {sess ? "Edit Session" : "Add Session"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Slide-Over Session Editor Sheet */}
      <Sheet
        open={Boolean(editor)}
        onOpenChange={(open) => {
          if (!open) setEditor(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-lg"
        >
          {editor && (
            <>
              <SheetHeader>
                <SheetTitle>
                  {editorSubject
                    ? `Day ${editorSubject.day_number} · ${editorSubject.title}`
                    : "Edit Session"}
                </SheetTitle>
                <SheetDescription>
                  {editorDivision?.name ?? "Division"} · Times stored in US
                  Eastern ({timezone})
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="sess-start"
                    label="Start Time (ET)"
                    required
                    error={fieldErrors.starts_at}
                  >
                    <Input
                      id="sess-start"
                      type="datetime-local"
                      value={editor.startsLocal}
                      onChange={(e) =>
                        setEditor((prev) =>
                          prev ? { ...prev, startsLocal: e.target.value } : prev
                        )
                      }
                    />
                  </Field>

                  <Field
                    id="sess-end"
                    label="End Time (ET)"
                    required
                    error={fieldErrors.ends_at}
                  >
                    <Input
                      id="sess-end"
                      type="datetime-local"
                      value={editor.endsLocal}
                      onChange={(e) =>
                        setEditor((prev) =>
                          prev ? { ...prev, endsLocal: e.target.value } : prev
                        )
                      }
                    />
                  </Field>
                </div>

                <Field
                  id="sess-agenda"
                  label="Session Agenda (Publicly Visible)"
                  hint="Short overview shown on the Curriculum flip card and Student Today card."
                  error={fieldErrors.agenda}
                >
                  <Textarea
                    id="sess-agenda"
                    rows={3}
                    value={editor.agenda}
                    placeholder="Interactive intro, visual exploration, and Q&A mission briefing."
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, agenda: e.target.value } : prev
                      )
                    }
                  />
                </Field>

                <Field
                  id="sess-classroom"
                  label="Google Classroom Link (Private — Approved Students Only)"
                  hint="Primary hub where students find homework, quizzes, materials, and recordings."
                  error={fieldErrors.classroom_link}
                >
                  <Input
                    id="sess-classroom"
                    type="url"
                    value={editor.classroom_link}
                    placeholder="https://classroom.google.com/..."
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev
                          ? { ...prev, classroom_link: e.target.value }
                          : prev
                      )
                    }
                  />
                </Field>

                <Field
                  id="sess-meet"
                  label="Google Meet Link (Private — Approved Students Only)"
                  hint="Must start with https://"
                  error={fieldErrors.meet_link}
                >
                  <Input
                    id="sess-meet"
                    type="url"
                    value={editor.meet_link}
                    placeholder="https://meet.google.com/..."
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, meet_link: e.target.value } : prev
                      )
                    }
                  />
                </Field>

                <Field
                  id="sess-recording"
                  label="Optional Backup Recording Link (Staff Reference)"
                  hint="Recordings and class materials should be posted directly in Google Classroom."
                  error={fieldErrors.recording_link}
                >
                  <Input
                    id="sess-recording"
                    type="url"
                    value={editor.recording_link}
                    placeholder="https://drive.google.com/..."
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev
                          ? { ...prev, recording_link: e.target.value }
                          : prev
                      )
                    }
                  />
                </Field>

                <div className="mt-2 flex justify-end gap-2 border-t border-white/10 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditor(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    loading={saving}
                    onClick={handleSave}
                  >
                    Save Session
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
