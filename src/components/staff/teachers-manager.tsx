"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Sparkles, Trash2, UserCheck, UserX } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  SubjectPill,
  Textarea,
  toast,
} from "@/components/ui";
import {
  deleteTeacherAction,
  upsertTeacherAction,
  type StaffSubjectRecord,
  type StaffTeacherRecord,
} from "@/lib/staff";
import { teacherUpsertSchema } from "@/lib/validation";

export interface TeachersManagerProps {
  initialTeachers: StaffTeacherRecord[];
  subjects: StaffSubjectRecord[];
  campYear: number;
  isPreview: boolean;
}

interface TeacherFormState {
  id?: string;
  name: string;
  role_title: string;
  bio: string;
  fun_fact: string;
  photo_url: string;
  sort_order: string;
  is_active: boolean;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/\s*\(.*?\)\s*/g, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function emptyFormState(nextOrder: number): TeacherFormState {
  return {
    name: "",
    role_title: "",
    bio: "",
    fun_fact: "",
    photo_url: "",
    sort_order: String(nextOrder),
    is_active: true,
  };
}

export function TeachersManager({
  initialTeachers,
  subjects,
  campYear,
  isPreview,
}: TeachersManagerProps) {
  const [teachers, setTeachers] = useState<StaffTeacherRecord[]>(() =>
    [...initialTeachers].sort((a, b) => a.sort_order - b.sort_order)
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<TeacherFormState>(() =>
    emptyFormState(initialTeachers.length + 1)
  );
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<StaffTeacherRecord | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const subjectsByTeacherId = useMemo(() => {
    const map = new Map<string, StaffSubjectRecord[]>();
    for (const subject of subjects) {
      if (!subject.teacher_id) continue;
      const list = map.get(subject.teacher_id) ?? [];
      list.push(subject);
      map.set(subject.teacher_id, list);
    }
    return map;
  }, [subjects]);

  const activeCount = useMemo(
    () => teachers.filter((t) => t.is_active).length,
    [teachers]
  );

  const openAddSheet = () => {
    const nextOrder =
      teachers.length > 0
        ? Math.max(...teachers.map((t) => t.sort_order)) + 1
        : 1;
    setForm(emptyFormState(nextOrder));
    setFieldErrors({});
    setSheetOpen(true);
  };

  const openEditSheet = (teacher: StaffTeacherRecord) => {
    setForm({
      id: teacher.id,
      name: teacher.name,
      role_title: teacher.role_title,
      bio: teacher.bio,
      fun_fact: teacher.fun_fact ?? "",
      photo_url: teacher.photo_url ?? "",
      sort_order: String(teacher.sort_order),
      is_active: teacher.is_active,
    });
    setFieldErrors({});
    setSheetOpen(true);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const rawInput = {
      id: form.id,
      camp_year: campYear,
      name: form.name,
      role_title: form.role_title,
      bio: form.bio,
      fun_fact: form.fun_fact,
      photo_url: form.photo_url,
      sort_order: Number(form.sort_order || 0),
      is_active: form.is_active,
    };

    const parsed = teacherUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      toast.error("Please fix the highlighted instructor fields.");
      return;
    }

    const previous = teachers;
    const optimisticId = form.id ?? crypto.randomUUID();
    const optimisticRecord: StaffTeacherRecord = {
      id: optimisticId,
      camp_year: campYear,
      profile_id: null,
      name: parsed.data.name,
      role_title: parsed.data.role_title,
      bio: parsed.data.bio,
      fun_fact: parsed.data.fun_fact,
      photo_url: parsed.data.photo_url,
      sort_order: parsed.data.sort_order,
      is_active: parsed.data.is_active,
    };

    setTeachers((prev) => {
      const next = form.id
        ? prev.map((t) =>
            t.id === form.id ? { ...t, ...optimisticRecord } : t
          )
        : [...prev, optimisticRecord];
      return next.sort((a, b) => a.sort_order - b.sort_order);
    });
    setSheetOpen(false);

    startTransition(async () => {
      const res = await upsertTeacherAction(rawInput);
      if (!res.ok) {
        setTeachers(previous);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setSheetOpen(true);
        toast.error(res.error);
        return;
      }

      if (res.data?.id && res.data.id !== optimisticId) {
        setTeachers((prev) =>
          prev.map((t) =>
            t.id === optimisticId ? { ...t, id: res.data!.id! } : t
          )
        );
      }
      toast.success(res.message);
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const previous = teachers;
    setTeachers((prev) => prev.filter((t) => t.id !== target.id));
    setDeleteTarget(null);

    startTransition(async () => {
      const res = await deleteTeacherAction({ id: target.id });
      if (!res.ok) {
        setTeachers(previous);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge variant="approved" dot>
            {activeCount} Public
          </StatusBadge>
          <StatusBadge variant="neutral">
            {teachers.length} Total Profiles
          </StatusBadge>
          {isPreview && (
            <span className="text-xs text-ink-300">
              Edits simulate live updates in preview mode.
            </span>
          )}
        </div>

        <Button
          variant="primary"
          size="sm"
          leadingIcon={<Plus className="size-4" aria-hidden="true" />}
          onClick={openAddSheet}
        >
          Add Instructor
        </Button>
      </div>

      {/* Instructor Cards Grid */}
      {teachers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
          <Sparkles className="size-8 text-gold-400" aria-hidden="true" />
          <h2 className="type-h3 text-ink-50">No instructor profiles yet</h2>
          <p className="max-w-md text-sm text-ink-300">
            Add your high school science instructors here. Active profiles
            appear on the public About page and Curriculum cards.
          </p>
          <Button
            variant="primary"
            size="sm"
            leadingIcon={<Plus className="size-4" aria-hidden="true" />}
            onClick={openAddSheet}
          >
            Add First Instructor
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {teachers.map((teacher) => {
            const assignedSubjects = subjectsByTeacherId.get(teacher.id) ?? [];

            return (
              <article
                key={teacher.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-5 transition-colors hover:border-cyan-400/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Avatar size="lg" goldRing={teacher.is_active}>
                      {teacher.photo_url ? (
                        <AvatarImage
                          src={teacher.photo_url}
                          alt={teacher.name}
                        />
                      ) : null}
                      <AvatarFallback>
                        {getInitials(teacher.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-lg font-bold text-ink-50">
                        {teacher.name}
                      </h2>
                      <p className="truncate text-sm font-medium text-cyan-400">
                        {teacher.role_title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {teacher.is_active ? (
                          <StatusBadge variant="approved">
                            <UserCheck className="size-3" aria-hidden="true" />
                            Visible
                          </StatusBadge>
                        ) : (
                          <StatusBadge variant="neutral">
                            <UserX className="size-3" aria-hidden="true" />
                            Hidden
                          </StatusBadge>
                        )}
                        <span className="text-xs text-ink-300">
                          Order #{teacher.sort_order}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${teacher.name}`}
                      onClick={() => openEditSheet(teacher)}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="danger"
                      size="icon-sm"
                      aria-label={`Delete ${teacher.name}`}
                      onClick={() => setDeleteTarget(teacher)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-ink-300">
                  {teacher.bio}
                </p>

                {teacher.fun_fact && (
                  <p className="rounded-xl border border-gold-500/20 bg-gold-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-ink-300">
                    <span className="font-semibold text-gold-400">
                      Fun fact:{" "}
                    </span>
                    {teacher.fun_fact}
                  </p>
                )}

                <div className="mt-auto border-t border-white/8 pt-3.5">
                  <p className="mb-2 text-[11px] font-semibold tracking-wider text-ink-300 uppercase">
                    Assigned Subjects ({assignedSubjects.length})
                  </p>
                  {assignedSubjects.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {assignedSubjects.map((subject) => (
                        <SubjectPill
                          key={subject.id}
                          accentColor={subject.accent_color}
                        >
                          Day {subject.day_number} · {subject.title}
                        </SubjectPill>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-500">
                      No subjects assigned yet (assign in Schedule).
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Slide-Over Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="flex h-full flex-col overflow-hidden"
        >
          <SheetHeader>
            <SheetTitle>
              {form.id ? "Edit Instructor Profile" : "Add Instructor Profile"}
            </SheetTitle>
            <SheetDescription>
              Active instructor profiles are displayed publicly on the About and
              Curriculum pages.
            </SheetDescription>
          </SheetHeader>

          <form
            id="teacher-editor-form"
            onSubmit={handleSave}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1"
          >
            {/* Live Avatar Preview */}
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-space-800/70 p-3">
              <Avatar size="md" goldRing={form.is_active}>
                {form.photo_url.trim() ? (
                  <AvatarImage
                    src={form.photo_url.trim()}
                    alt={form.name || "Instructor preview"}
                  />
                ) : null}
                <AvatarFallback>
                  {getInitials(form.name || "IN")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-50">
                  {form.name.trim() || "Instructor Name"}
                </p>
                <p className="truncate text-xs text-cyan-400">
                  {form.role_title.trim() || "Role Title"}
                </p>
              </div>
            </div>

            <Field
              id="teacher-name"
              label="Full Name"
              required
              error={fieldErrors.name}
            >
              <Input
                id="teacher-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Maya Lin"
                error={Boolean(fieldErrors.name)}
              />
            </Field>

            <Field
              id="teacher-role"
              label="Role Title"
              required
              error={fieldErrors.role_title}
            >
              <Input
                id="teacher-role"
                value={form.role_title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, role_title: e.target.value }))
                }
                placeholder="e.g., Co-Founder & Biology Instructor"
                error={Boolean(fieldErrors.role_title)}
              />
            </Field>

            <Field
              id="teacher-bio"
              label="Short Bio"
              required
              error={fieldErrors.bio}
            >
              <Textarea
                id="teacher-bio"
                rows={4}
                value={form.bio}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                placeholder="Share their science passions and teaching style..."
                error={Boolean(fieldErrors.bio)}
              />
            </Field>

            <Field
              id="teacher-fun-fact"
              label="Fun Fact"
              hint="Optional kid-friendly icebreaker shown on their profile card."
              error={fieldErrors.fun_fact}
            >
              <Input
                id="teacher-fun-fact"
                value={form.fun_fact}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fun_fact: e.target.value }))
                }
                placeholder="e.g., Built a backyard telescope to view Saturn's rings"
                error={Boolean(fieldErrors.fun_fact)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field
                id="teacher-photo"
                label="Photo URL"
                hint="https:// or /images/..."
                error={fieldErrors.photo_url}
                className="sm:col-span-2"
              >
                <Input
                  id="teacher-photo"
                  value={form.photo_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, photo_url: e.target.value }))
                  }
                  placeholder="https://... or leave blank"
                  error={Boolean(fieldErrors.photo_url)}
                />
              </Field>

              <Field
                id="teacher-order"
                label="Sort Order"
                error={fieldErrors.sort_order}
              >
                <Input
                  id="teacher-order"
                  type="number"
                  min={0}
                  max={100}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sort_order: e.target.value }))
                  }
                  error={Boolean(fieldErrors.sort_order)}
                />
              </Field>
            </div>

            <div className="rounded-xl border border-white/10 bg-space-800/60 p-3.5">
              <Checkbox
                id="teacher-active"
                checked={form.is_active}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({
                    ...prev,
                    is_active: checked === true,
                  }))
                }
                label="Show publicly on website"
                description="Uncheck to hide this profile from About and Homepage without deleting it."
              />
            </div>
          </form>

          <SheetFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSheetOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="teacher-editor-form"
              variant="primary"
              size="sm"
              loading={isPending}
            >
              {form.id ? "Save Changes" : "Add Instructor"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Instructor Profile?</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <strong className="text-ink-50">{deleteTarget?.name}</strong>? Any
              subjects assigned to them will remain in the schedule with no
              assigned teacher until updated.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={isPending}
              onClick={handleConfirmDelete}
            >
              Delete Instructor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
