"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  GlassCard,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
  deleteSubjectAction,
  reorderSubjectsAction,
  upsertSubjectAction,
  type StaffSubjectRecord,
  type StaffTeacherRecord,
} from "@/lib/staff";
import { formatDayShort } from "@/lib/time";
import { subjectUpsertSchema } from "@/lib/validation";

export interface ScheduleManagerProps {
  initialSubjects: StaffSubjectRecord[];
  teachers: StaffTeacherRecord[];
  campYear: number;
}

const ACCENT_PRESETS = [
  { label: "Emerald (Bio/Med)", hex: "#34D399" },
  { label: "Purple (Chem/Mat)", hex: "#C084FC" },
  { label: "Cyan (Phys/Eng)", hex: "#38D6F5" },
  { label: "Amber (Earth/Clim)", hex: "#F59E0B" },
  { label: "Indigo (Astro/Space)", hex: "#818CF8" },
] as const;

const ICON_OPTIONS = [
  "Dna",
  "FlaskConical",
  "Magnet",
  "Mountain",
  "Telescope",
  "HeartPulse",
  "Atom",
  "Bot",
  "Leaf",
  "Rocket",
] as const;

interface SubjectFormState {
  id?: number;
  day_number: string;
  date: string;
  week: "1" | "2";
  title: string;
  slug: string;
  description: string;
  real_world_application: string;
  teacher_id: string;
  accent_color: string;
  icon_name: string;
  image_url: string;
  paired_subject_id: string;
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptySubjectForm(nextDay: number): SubjectFormState {
  const clamped = Math.max(1, Math.min(10, nextDay));
  return {
    day_number: String(clamped),
    date: "2027-07-12",
    week: clamped <= 5 ? "1" : "2",
    title: "",
    slug: "",
    description: "",
    real_world_application: "",
    teacher_id: "none",
    accent_color: "#38D6F5",
    icon_name: "Atom",
    image_url: "",
    paired_subject_id: "none",
  };
}

function subjectToForm(subj: StaffSubjectRecord): SubjectFormState {
  return {
    id: subj.id,
    day_number: String(subj.day_number),
    date: subj.date,
    week: subj.week === 2 ? "2" : "1",
    title: subj.title,
    slug: subj.slug,
    description: subj.description,
    real_world_application: subj.real_world_application,
    teacher_id: subj.teacher_id ?? "none",
    accent_color: subj.accent_color,
    icon_name: subj.icon_name,
    image_url: subj.image_url ?? "",
    paired_subject_id: subj.paired_subject_id
      ? String(subj.paired_subject_id)
      : "none",
  };
}

/**
 * Staff Schedule & Subjects Manager (DESIGN.md §9.10 & J8):
 * Grouped by Week 1 Discover & Week 2 Apply, up/down day reorder,
 * right slide-over Sheet editor with live preview, and delete confirmation Dialog.
 */
export function ScheduleManager({
  initialSubjects,
  teachers,
  campYear,
}: ScheduleManagerProps) {
  const [subjects, setSubjects] = useState<StaffSubjectRecord[]>(() =>
    [...initialSubjects].sort((a, b) => a.day_number - b.day_number)
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<SubjectFormState>(() => emptySubjectForm(1));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffSubjectRecord | null>(
    null
  );

  const teacherById = useMemo(
    () => new Map(teachers.map((t) => [t.id, t])),
    [teachers]
  );

  const openAdd = () => {
    setForm(emptySubjectForm(subjects.length + 1));
    setFieldErrors({});
    setSheetOpen(true);
  };

  const openEdit = (subj: StaffSubjectRecord) => {
    setForm(subjectToForm(subj));
    setFieldErrors({});
    setSheetOpen(true);
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= subjects.length) return;

    const previous = subjects;
    const next = [...subjects];
    const current = next[index];
    const neighbor = next[swapIndex];
    if (!current || !neighbor) return;

    // Swap day slots cleanly
    next[index] = {
      ...neighbor,
      day_number: current.day_number,
      date: current.date,
      week: current.week,
    };
    next[swapIndex] = {
      ...current,
      day_number: neighbor.day_number,
      date: neighbor.date,
      week: neighbor.week,
    };

    setSubjects(next);
    setReordering(true);

    const result = await reorderSubjectsAction({
      orderedIds: next.map((s) => s.id),
    });

    setReordering(false);
    if (!result.ok) {
      setSubjects(previous);
      toast.error(result.error);
      return;
    }

    toast.success(result.message);
  };

  const handleSave = async () => {
    setFieldErrors({});
    const payload = {
      id: form.id,
      camp_year: campYear,
      day_number: Number(form.day_number),
      date: form.date,
      week: Number(form.week) as 1 | 2,
      title: form.title,
      slug: form.slug || toSlug(form.title),
      description: form.description,
      real_world_application: form.real_world_application,
      teacher_id: form.teacher_id === "none" ? null : form.teacher_id,
      accent_color: form.accent_color,
      icon_name: form.icon_name,
      image_url: form.image_url.trim() === "" ? null : form.image_url.trim(),
      paired_subject_id:
        form.paired_subject_id === "none"
          ? null
          : Number(form.paired_subject_id),
    };

    const parsed = subjectUpsertSchema.safeParse(payload);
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
    const result = await upsertSubjectAction(payload);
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

    const savedId = result.data?.id ?? form.id ?? Date.now();
    const updatedRecord: StaffSubjectRecord = {
      id: savedId,
      camp_year: campYear,
      day_number: parsed.data.day_number,
      date: parsed.data.date,
      week: parsed.data.week === 2 ? 2 : 1,
      slug: parsed.data.slug,
      title: parsed.data.title,
      description: parsed.data.description,
      real_world_application: parsed.data.real_world_application,
      teacher_id: parsed.data.teacher_id,
      accent_color: parsed.data.accent_color,
      icon_name: parsed.data.icon_name,
      image_url: parsed.data.image_url,
      paired_subject_id: parsed.data.paired_subject_id,
    };

    setSubjects((prev) => {
      const exists = prev.some((s) => s.id === savedId);
      const next = exists
        ? prev.map((s) => (s.id === savedId ? updatedRecord : s))
        : [...prev, updatedRecord];
      return next.sort((a, b) => a.day_number - b.day_number);
    });

    toast.success(result.message);
    setSheetOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const previous = subjects;
    setSubjects((prev) => prev.filter((s) => s.id !== target.id));

    const result = await deleteSubjectAction({ id: target.id });
    if (!result.ok) {
      setSubjects(previous);
      toast.error(result.error);
      return;
    }

    toast.success(result.message);
  };

  const renderWeekGroup = (week: 1 | 2, heading: string, subtitle: string) => {
    const group = subjects
      .map((subj, globalIndex) => ({ subj, globalIndex }))
      .filter(({ subj }) => subj.week === week);

    return (
      <GlassCard className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge variant={week === 1 ? "info" : "gold"} dot>
                Week {week} · {week === 1 ? "Discover" : "Apply"}
              </StatusBadge>
              <span className="text-xs text-ink-300">
                {group.length} subject{group.length === 1 ? "" : "s"}
              </span>
            </div>
            <h2 className="mt-2 font-heading text-lg font-semibold text-ink-50">
              {heading}
            </h2>
            <p className="text-xs text-ink-300">{subtitle}</p>
          </div>
        </div>

        {group.length === 0 ? (
          <p className="rounded-xl border border-white/8 bg-space-900/50 p-6 text-center text-sm text-ink-300">
            No subjects assigned to Week {week} yet.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {group.map(({ subj, globalIndex }) => {
              const teacher = subj.teacher_id
                ? teacherById.get(subj.teacher_id)
                : null;
              return (
                <li
                  key={subj.id}
                  className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-white/10 bg-space-900/70 p-4 pl-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1.5"
                    style={{ backgroundColor: subj.accent_color }}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-space-800 px-2.5 py-0.5 text-xs font-semibold text-ink-50">
                        Day {subj.day_number} · {formatDayShort(subj.date)}
                      </span>
                      <span className="font-mono text-xs text-ink-500">
                        /{subj.slug}
                      </span>
                      {subj.image_url && (
                        <StatusBadge variant="approved">Art Ready</StatusBadge>
                      )}
                    </div>

                    <p className="mt-1.5 font-heading text-base font-semibold text-ink-50">
                      {subj.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-ink-300">
                      {teacher ? `Instructor: ${teacher.name} · ` : ""}
                      {subj.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={reordering || globalIndex === 0}
                      aria-label={`Move ${subj.title} up`}
                      onClick={() => handleMove(globalIndex, -1)}
                    >
                      <ArrowUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={
                        reordering || globalIndex === subjects.length - 1
                      }
                      aria-label={`Move ${subj.title} down`}
                      onClick={() => handleMove(globalIndex, 1)}
                    >
                      <ArrowDown className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(subj)}
                      leadingIcon={
                        <Pencil className="size-3.5" aria-hidden="true" />
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${subj.title}`}
                      onClick={() => setDeleteTarget(subj)}
                      className="text-danger hover:bg-danger/15 hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </GlassCard>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={openAdd}
          leadingIcon={<Plus className="size-4" aria-hidden="true" />}
        >
          Add Subject
        </Button>
      </div>

      {renderWeekGroup(
        1,
        "Core Scientific Foundations",
        "Days 1–5 introduce each discipline before its Week 2 real-world pairing."
      )}

      {renderWeekGroup(
        2,
        "Real-World Applications",
        "Days 6–10 show how each Week 1 foundation solves real-world challenges."
      )}

      {/* Add / Edit Slide-Over Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-lg"
        >
          <SheetHeader>
            <SheetTitle>
              {form.id ? "Edit Camp Subject" : "Add Camp Subject"}
            </SheetTitle>
            <SheetDescription>
              Changes update the public Curriculum timeline and Homepage
              automatically.
            </SheetDescription>
          </SheetHeader>

          {/* Live Preview Pill */}
          <div
            className="mt-4 rounded-xl border border-white/10 bg-space-900/75 p-3.5"
            style={{ borderTop: `4px solid ${form.accent_color}` }}
          >
            <p className="text-xs font-semibold text-cyan-400">
              Day {form.day_number} · Week {form.week} (
              {form.week === "1" ? "Discover" : "Apply"})
            </p>
            <p className="mt-0.5 font-heading text-base font-semibold text-ink-50">
              {form.title || "Subject Title Preview"}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <Field
                id="subj-day"
                label="Day (1–10)"
                required
                error={fieldErrors.day_number}
              >
                <Input
                  id="subj-day"
                  type="number"
                  min={1}
                  max={10}
                  value={form.day_number}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, day_number: e.target.value }))
                  }
                />
              </Field>

              <Field
                id="subj-week"
                label="Week"
                required
                error={fieldErrors.week}
              >
                <Select
                  value={form.week}
                  onValueChange={(val) =>
                    setForm((prev) => ({
                      ...prev,
                      week: val === "2" ? "2" : "1",
                    }))
                  }
                >
                  <SelectTrigger id="subj-week">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Week 1 · Discover</SelectItem>
                    <SelectItem value="2">Week 2 · Apply</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field
                id="subj-date"
                label="Date"
                required
                error={fieldErrors.date}
              >
                <Input
                  id="subj-date"
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                id="subj-title"
                label="Subject Title"
                required
                error={fieldErrors.title}
              >
                <Input
                  id="subj-title"
                  value={form.title}
                  placeholder="Biology"
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: prev.id ? prev.slug : toSlug(nextTitle),
                    }));
                  }}
                />
              </Field>

              <Field
                id="subj-slug"
                label="URL Slug"
                required
                error={fieldErrors.slug}
              >
                <Input
                  id="subj-slug"
                  value={form.slug}
                  placeholder="biology"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                id="subj-teacher"
                label="Lead Instructor"
                error={fieldErrors.teacher_id}
              >
                <Select
                  value={form.teacher_id}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, teacher_id: val }))
                  }
                >
                  <SelectTrigger id="subj-teacher">
                    <SelectValue placeholder="Unassigned" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field
                id="subj-icon"
                label="Lucide Icon"
                required
                error={fieldErrors.icon_name}
              >
                <Select
                  value={form.icon_name}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, icon_name: val }))
                  }
                >
                  <SelectTrigger id="subj-icon">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((icon) => (
                      <SelectItem key={icon} value={icon}>
                        {icon}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field
              id="subj-accent"
              label="Accent Color (Hex)"
              required
              error={fieldErrors.accent_color}
            >
              <div className="flex flex-col gap-2">
                <Input
                  id="subj-accent"
                  value={form.accent_color}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      accent_color: e.target.value,
                    }))
                  }
                />
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          accent_color: preset.hex,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-space-800 px-2.5 py-1 text-[11px] text-ink-300 hover:border-cyan-400/50 hover:text-ink-50"
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </Field>

            <Field
              id="subj-desc"
              label="What You'll Learn (Description)"
              required
              error={fieldErrors.description}
            >
              <Textarea
                id="subj-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </Field>

            <Field
              id="subj-realworld"
              label="Real-World Application"
              required
              error={fieldErrors.real_world_application}
            >
              <Textarea
                id="subj-realworld"
                rows={3}
                value={form.real_world_application}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    real_world_application: e.target.value,
                  }))
                }
              />
            </Field>

            <Field
              id="subj-image"
              label="Illustration Path or HTTPS URL (Optional)"
              hint="e.g. /images/subjects/biology.webp"
              error={fieldErrors.image_url}
            >
              <Input
                id="subj-image"
                value={form.image_url}
                placeholder="/images/subjects/biology.webp"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image_url: e.target.value }))
                }
              />
            </Field>

            <Field
              id="subj-pair"
              label="Discover <-> Apply Paired Subject (Optional)"
              error={fieldErrors.paired_subject_id}
            >
              <Select
                value={form.paired_subject_id}
                onValueChange={(val) =>
                  setForm((prev) => ({ ...prev, paired_subject_id: val }))
                }
              >
                <SelectTrigger id="subj-pair">
                  <SelectValue placeholder="No pairing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No pairing</SelectItem>
                  {subjects
                    .filter((s) => s.id !== form.id)
                    .map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        Day {s.day_number} · {s.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="mt-2 flex justify-end gap-2 border-t border-white/10 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSheetOpen(false)}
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
                Save Subject
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete subject?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.title}</strong>? Any sessions linked to
              this subject may also be removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
            >
              Delete Subject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
