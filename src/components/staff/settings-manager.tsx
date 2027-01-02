"use client";

import { useState, useTransition } from "react";
import { formatInTimeZone } from "date-fns-tz";
import {
  Award,
  CalendarDays,
  Layers,
  Lock,
  Save,
  Settings2,
} from "lucide-react";
import {
  Button,
  Checkbox,
  Field,
  Input,
  StatusBadge,
  toast,
} from "@/components/ui";
import {
  updateDivisionAction,
  updateSettingsAction,
  type StaffDivisionRecord,
} from "@/lib/staff";
import type { PublicCampSettings } from "@/lib/supabase";
import { CAMP_TIMEZONE } from "@/lib/time";
import { divisionUpdateSchema, settingsUpdateSchema } from "@/lib/validation";

export interface SettingsManagerProps {
  initialSettings: PublicCampSettings;
  initialDivisions: StaffDivisionRecord[];
  isPreview: boolean;
}

interface GeneralFormState {
  campName: string;
  campYear: string;
  campStartDate: string;
  campEndDate: string;
  registrationOpensAt: string;
  registrationClosesAt: string;
  timezone: string;
  contactEmail: string;
  donateEnabled: boolean;
  xpAttendance: string;
  xpHomework: string;
  xpQuizCorrect: string;
  xpSubjectBadge: string;
  certificateMinAttendance: string;
}

interface DivisionFormState {
  id: number;
  name: string;
  recommended_grades: string;
  capacity: string;
  classroom_code: string;
  classroom_link: string;
}

function isoToEtDatetimeLocal(iso: string, tz: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return formatInTimeZone(d, tz || CAMP_TIMEZONE, "yyyy-MM-dd'T'HH:mm");
}

function etDatetimeLocalToIso(localValue: string, fallbackIso: string): string {
  const trimmed = localValue.trim();
  if (!trimmed) return fallbackIso;
  // Preserve March EST (-05:00) vs July EDT (-04:00) cleanly
  const month = Number(trimmed.slice(5, 7));
  const offset = month >= 4 && month <= 10 ? "-04:00" : "-05:00";
  return `${trimmed}:00${offset}`;
}

export function SettingsManager({
  initialSettings,
  initialDivisions,
  isPreview,
}: SettingsManagerProps) {
  const [general, setGeneral] = useState<GeneralFormState>(() => ({
    campName: initialSettings.campName,
    campYear: String(initialSettings.campYear),
    campStartDate: initialSettings.campStartDate,
    campEndDate: initialSettings.campEndDate,
    registrationOpensAt: isoToEtDatetimeLocal(
      initialSettings.registrationOpensAt,
      initialSettings.timezone
    ),
    registrationClosesAt: isoToEtDatetimeLocal(
      initialSettings.registrationClosesAt,
      initialSettings.timezone
    ),
    timezone: initialSettings.timezone,
    contactEmail: initialSettings.contactEmail,
    donateEnabled: initialSettings.donateEnabled,
    xpAttendance: String(initialSettings.xpRules.attendance),
    xpHomework: String(initialSettings.xpRules.homework_submit),
    xpQuizCorrect: String(initialSettings.xpRules.quiz_correct),
    xpSubjectBadge: String(initialSettings.xpRules.subject_badge),
    certificateMinAttendance: String(initialSettings.certificateMinAttendance),
  }));

  const [generalErrors, setGeneralErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [isSavingGeneral, startGeneralTransition] = useTransition();

  const [divisions, setDivisions] =
    useState<StaffDivisionRecord[]>(initialDivisions);
  const [divisionForms, setDivisionForms] = useState<
    Record<number, DivisionFormState>
  >(() => {
    const initial: Record<number, DivisionFormState> = {};
    for (const d of initialDivisions) {
      initial[d.id] = {
        id: d.id,
        name: d.name,
        recommended_grades: d.recommended_grades,
        capacity: String(d.capacity),
        classroom_code: d.classroom_code ?? "",
        classroom_link: d.classroom_link ?? "",
      };
    }
    return initial;
  });
  const [divisionErrors, setDivisionErrors] = useState<
    Record<number, Record<string, string | undefined>>
  >({});
  const [savingDivisionId, setSavingDivisionId] = useState<number | null>(null);

  const handleSaveGeneral = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGeneralErrors({});

    const rawInput = {
      campName: general.campName,
      campYear: Number(general.campYear),
      campStartDate: general.campStartDate,
      campEndDate: general.campEndDate,
      registrationOpensAt: etDatetimeLocalToIso(
        general.registrationOpensAt,
        initialSettings.registrationOpensAt
      ),
      registrationClosesAt: etDatetimeLocalToIso(
        general.registrationClosesAt,
        initialSettings.registrationClosesAt
      ),
      timezone: general.timezone,
      contactEmail: general.contactEmail,
      donateEnabled: general.donateEnabled,
      xpRules: {
        attendance: Number(general.xpAttendance),
        homework_submit: Number(general.xpHomework),
        quiz_correct: Number(general.xpQuizCorrect),
        subject_badge: Number(general.xpSubjectBadge),
      },
      certificateMinAttendance: Number(general.certificateMinAttendance),
    };

    const parsed = settingsUpdateSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setGeneralErrors(nextErrors);
      toast.error("Please fix the highlighted camp settings.");
      return;
    }

    startGeneralTransition(async () => {
      const res = await updateSettingsAction(rawInput);
      if (!res.ok) {
        if (res.fieldErrors) setGeneralErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  const updateDivisionField = (
    divisionId: number,
    field: keyof Omit<DivisionFormState, "id">,
    value: string
  ) => {
    setDivisionForms((prev) => ({
      ...prev,
      [divisionId]: {
        ...prev[divisionId],
        [field]: value,
      },
    }));
  };

  const handleSaveDivision = async (
    event: React.FormEvent<HTMLFormElement>,
    divisionId: number
  ) => {
    event.preventDefault();
    const draft = divisionForms[divisionId];
    if (!draft) return;

    setDivisionErrors((prev) => ({ ...prev, [divisionId]: {} }));

    const rawInput = {
      id: divisionId,
      name: draft.name,
      recommended_grades: draft.recommended_grades,
      capacity: Number(draft.capacity),
      classroom_code: draft.classroom_code,
      classroom_link: draft.classroom_link,
    };

    const parsed = divisionUpdateSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setDivisionErrors((prev) => ({ ...prev, [divisionId]: nextErrors }));
      toast.error(`Please check the highlighted fields for ${draft.name}.`);
      return;
    }

    const previousDivisions = divisions;
    setDivisions((prev) =>
      prev.map((d) =>
        d.id === divisionId
          ? {
              ...d,
              name: parsed.data.name,
              recommended_grades: parsed.data.recommended_grades,
              capacity: parsed.data.capacity,
              classroom_code: parsed.data.classroom_code,
              classroom_link: parsed.data.classroom_link,
              seats_left: Math.max(
                parsed.data.capacity - (d.approved_count + d.pending_count),
                0
              ),
            }
          : d
      )
    );

    setSavingDivisionId(divisionId);
    try {
      const res = await updateDivisionAction(rawInput);
      if (!res.ok) {
        setDivisions(previousDivisions);
        if (res.fieldErrors) {
          setDivisionErrors((prev) => ({
            ...prev,
            [divisionId]: res.fieldErrors!,
          }));
        }
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    } finally {
      setSavingDivisionId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* General Camp Settings Form */}
      <form
        onSubmit={handleSaveGeneral}
        noValidate
        className="space-y-6 rounded-2xl border border-white/10 bg-space-800/75 p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Settings2 className="size-5 text-cyan-400" aria-hidden="true" />
              <h2 className="font-heading text-xl font-bold text-ink-50">
                General Camp Settings
              </h2>
            </div>
            <p className="text-sm text-ink-300">
              Updates here propagate across the public website, registration
              window countdowns, and student dashboards.
            </p>
          </div>
          {isPreview && <StatusBadge variant="info">Preview Mode</StatusBadge>}
        </div>

        {/* Identity & Contact */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field
            id="setting-camp-name"
            label="Camp Name"
            required
            error={generalErrors.campName}
            className="md:col-span-2"
          >
            <Input
              id="setting-camp-name"
              value={general.campName}
              onChange={(e) =>
                setGeneral((prev) => ({ ...prev, campName: e.target.value }))
              }
              error={Boolean(generalErrors.campName)}
            />
          </Field>

          <Field
            id="setting-camp-year"
            label="Camp Year"
            required
            error={generalErrors.campYear}
          >
            <Input
              id="setting-camp-year"
              type="number"
              min={2025}
              max={2100}
              value={general.campYear}
              onChange={(e) =>
                setGeneral((prev) => ({ ...prev, campYear: e.target.value }))
              }
              error={Boolean(generalErrors.campYear)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            id="setting-contact-email"
            label="Public Contact Email"
            required
            error={generalErrors.contactEmail}
          >
            <Input
              id="setting-contact-email"
              type="email"
              value={general.contactEmail}
              onChange={(e) =>
                setGeneral((prev) => ({
                  ...prev,
                  contactEmail: e.target.value,
                }))
              }
              error={Boolean(generalErrors.contactEmail)}
            />
          </Field>

          <Field
            id="setting-timezone"
            label="Canonical Timezone"
            hint="Stored in US Eastern (America/New_York); auto-converted for visitors."
            required
            error={generalErrors.timezone}
          >
            <Input
              id="setting-timezone"
              value={general.timezone}
              onChange={(e) =>
                setGeneral((prev) => ({ ...prev, timezone: e.target.value }))
              }
              error={Boolean(generalErrors.timezone)}
            />
          </Field>
        </div>

        {/* Camp Dates & Registration Window */}
        <div className="space-y-3 border-t border-white/8 pt-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-cyan-400">
            <CalendarDays className="size-4" aria-hidden="true" />
            <span>Camp Dates &amp; Registration Window</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              id="setting-start-date"
              label="Camp Start Date"
              required
              error={generalErrors.campStartDate}
            >
              <Input
                id="setting-start-date"
                type="date"
                value={general.campStartDate}
                onChange={(e) =>
                  setGeneral((prev) => ({
                    ...prev,
                    campStartDate: e.target.value,
                  }))
                }
                error={Boolean(generalErrors.campStartDate)}
              />
            </Field>

            <Field
              id="setting-end-date"
              label="Camp End Date"
              required
              error={generalErrors.campEndDate}
            >
              <Input
                id="setting-end-date"
                type="date"
                value={general.campEndDate}
                onChange={(e) =>
                  setGeneral((prev) => ({
                    ...prev,
                    campEndDate: e.target.value,
                  }))
                }
                error={Boolean(generalErrors.campEndDate)}
              />
            </Field>

            <Field
              id="setting-reg-open"
              label="Registration Opens (ET)"
              required
              error={generalErrors.registrationOpensAt}
            >
              <Input
                id="setting-reg-open"
                type="datetime-local"
                value={general.registrationOpensAt}
                onChange={(e) =>
                  setGeneral((prev) => ({
                    ...prev,
                    registrationOpensAt: e.target.value,
                  }))
                }
                error={Boolean(generalErrors.registrationOpensAt)}
              />
            </Field>

            <Field
              id="setting-reg-close"
              label="Registration Closes (ET)"
              required
              error={generalErrors.registrationClosesAt}
            >
              <Input
                id="setting-reg-close"
                type="datetime-local"
                value={general.registrationClosesAt}
                onChange={(e) =>
                  setGeneral((prev) => ({
                    ...prev,
                    registrationClosesAt: e.target.value,
                  }))
                }
                error={Boolean(generalErrors.registrationClosesAt)}
              />
            </Field>
          </div>
        </div>

        {/* Certificate Eligibility Criteria */}
        <div className="space-y-3 border-t border-white/8 pt-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-gold-400">
            <Award className="size-4" aria-hidden="true" />
            <span>Certificate of Completion Criteria</span>
          </div>
          <p className="text-xs text-ink-300">
            Certificate eligibility is based solely on live session attendance.
            Homework, quizzes, and recordings are managed on Google Classroom.
          </p>

          <div className="max-w-xs">
            <Field
              id="setting-cert-min"
              label="Minimum Sessions Attended (of 10)"
              hint="Default: 8 of 10 live classes."
              error={generalErrors.certificateMinAttendance}
            >
              <Input
                id="setting-cert-min"
                type="number"
                min={1}
                max={10}
                value={general.certificateMinAttendance}
                onChange={(e) =>
                  setGeneral((prev) => ({
                    ...prev,
                    certificateMinAttendance: e.target.value,
                  }))
                }
                error={Boolean(generalErrors.certificateMinAttendance)}
              />
            </Field>
          </div>

          <details className="rounded-xl border border-white/10 bg-space-900/55 px-4 py-3 text-xs text-ink-300">
            <summary className="cursor-pointer font-semibold text-ink-300 hover:text-ink-50">
              Legacy XP settings (preserved for DB compatibility — not shown to
              students)
            </summary>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field
                id="setting-xp-attendance"
                label="Attend Session (XP)"
                error={generalErrors["xpRules.attendance"]}
              >
                <Input
                  id="setting-xp-attendance"
                  type="number"
                  min={0}
                  max={500}
                  value={general.xpAttendance}
                  onChange={(e) =>
                    setGeneral((prev) => ({
                      ...prev,
                      xpAttendance: e.target.value,
                    }))
                  }
                  error={Boolean(generalErrors["xpRules.attendance"])}
                />
              </Field>

              <Field
                id="setting-xp-homework"
                label="Submit Mission (XP)"
                error={generalErrors["xpRules.homework_submit"]}
              >
                <Input
                  id="setting-xp-homework"
                  type="number"
                  min={0}
                  max={500}
                  value={general.xpHomework}
                  onChange={(e) =>
                    setGeneral((prev) => ({
                      ...prev,
                      xpHomework: e.target.value,
                    }))
                  }
                  error={Boolean(generalErrors["xpRules.homework_submit"])}
                />
              </Field>

              <Field
                id="setting-xp-quiz"
                label="Quiz Correct (XP)"
                error={generalErrors["xpRules.quiz_correct"]}
              >
                <Input
                  id="setting-xp-quiz"
                  type="number"
                  min={0}
                  max={200}
                  value={general.xpQuizCorrect}
                  onChange={(e) =>
                    setGeneral((prev) => ({
                      ...prev,
                      xpQuizCorrect: e.target.value,
                    }))
                  }
                  error={Boolean(generalErrors["xpRules.quiz_correct"])}
                />
              </Field>

              <Field
                id="setting-xp-badge"
                label="Subject Badge (XP)"
                error={generalErrors["xpRules.subject_badge"]}
              >
                <Input
                  id="setting-xp-badge"
                  type="number"
                  min={0}
                  max={500}
                  value={general.xpSubjectBadge}
                  onChange={(e) =>
                    setGeneral((prev) => ({
                      ...prev,
                      xpSubjectBadge: e.target.value,
                    }))
                  }
                  error={Boolean(generalErrors["xpRules.subject_badge"])}
                />
              </Field>
            </div>
          </details>
        </div>

        {/* Donate Toggle & Save */}
        <div className="flex flex-col gap-4 border-t border-white/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Checkbox
            id="setting-donate-enabled"
            checked={general.donateEnabled}
            onCheckedChange={(checked) =>
              setGeneral((prev) => ({
                ...prev,
                donateEnabled: checked === true,
              }))
            }
            label="Enable Donate CTA button on /donate"
            description="Keep unchecked while the donation provider is still coming soon."
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSavingGeneral}
            leadingIcon={<Save className="size-4" aria-hidden="true" />}
          >
            Save Camp Settings
          </Button>
        </div>
      </form>

      {/* Per-Division Editor */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Layers className="size-5 text-gold-400" aria-hidden="true" />
              <h2 className="font-heading text-xl font-bold text-ink-50">
                Divisions, Capacities &amp; Google Classrooms
              </h2>
            </div>
            <p className="text-sm text-ink-300">
              Classroom invite codes and links are private—only revealed inside
              approved Student and Parent dashboards.
            </p>
          </div>
          <StatusBadge variant="approved">
            <Lock className="size-3.5" aria-hidden="true" />
            Classroom Links Protected
          </StatusBadge>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {divisions.map((division) => {
            const draft = divisionForms[division.id];
            const errs = divisionErrors[division.id] ?? {};
            const isSavingThis = savingDivisionId === division.id;

            if (!draft) return null;

            return (
              <form
                key={division.id}
                onSubmit={(e) => handleSaveDivision(e, division.id)}
                noValidate
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
                  <h3 className="font-heading text-base font-bold text-ink-50">
                    {division.name}
                  </h3>
                  <StatusBadge variant="info">
                    {division.seats_left} / {division.capacity} open
                  </StatusBadge>
                </div>

                <p className="text-xs text-ink-300">
                  Approved: {division.approved_count} · Pending:{" "}
                  {division.pending_count} · Waitlist: {division.waitlist_count}
                </p>

                <Field
                  id={`div-name-${division.id}`}
                  label="Division Name"
                  required
                  error={errs.name}
                >
                  <Input
                    id={`div-name-${division.id}`}
                    value={draft.name}
                    onChange={(e) =>
                      updateDivisionField(division.id, "name", e.target.value)
                    }
                    error={Boolean(errs.name)}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field
                    id={`div-grades-${division.id}`}
                    label="Grade Range"
                    required
                    error={errs.recommended_grades}
                  >
                    <Input
                      id={`div-grades-${division.id}`}
                      value={draft.recommended_grades}
                      onChange={(e) =>
                        updateDivisionField(
                          division.id,
                          "recommended_grades",
                          e.target.value
                        )
                      }
                      error={Boolean(errs.recommended_grades)}
                    />
                  </Field>

                  <Field
                    id={`div-capacity-${division.id}`}
                    label="Capacity"
                    required
                    error={errs.capacity}
                  >
                    <Input
                      id={`div-capacity-${division.id}`}
                      type="number"
                      min={1}
                      max={500}
                      value={draft.capacity}
                      onChange={(e) =>
                        updateDivisionField(
                          division.id,
                          "capacity",
                          e.target.value
                        )
                      }
                      error={Boolean(errs.capacity)}
                    />
                  </Field>
                </div>

                <Field
                  id={`div-code-${division.id}`}
                  label="Classroom Code (Private)"
                  error={errs.classroom_code}
                >
                  <Input
                    id={`div-code-${division.id}`}
                    value={draft.classroom_code}
                    onChange={(e) =>
                      updateDivisionField(
                        division.id,
                        "classroom_code",
                        e.target.value
                      )
                    }
                    placeholder="e.g., ING-LOW-27"
                    error={Boolean(errs.classroom_code)}
                  />
                </Field>

                <Field
                  id={`div-link-${division.id}`}
                  label="Google Classroom URL (Private)"
                  error={errs.classroom_link}
                >
                  <Input
                    id={`div-link-${division.id}`}
                    type="url"
                    value={draft.classroom_link}
                    onChange={(e) =>
                      updateDivisionField(
                        division.id,
                        "classroom_link",
                        e.target.value
                      )
                    }
                    placeholder="https://classroom.google.com/c/..."
                    error={Boolean(errs.classroom_link)}
                  />
                </Field>

                <div className="mt-auto pt-2">
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    loading={isSavingThis}
                    leadingIcon={<Save className="size-4" aria-hidden="true" />}
                  >
                    Save {division.name}
                  </Button>
                </div>
              </form>
            );
          })}
        </div>
      </section>
    </div>
  );
}
