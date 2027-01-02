"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { formatInTimeZone } from "date-fns-tz";
import {
  CalendarClock,
  ExternalLink,
  Mail,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import {
  deleteAnnouncementAction,
  upsertAnnouncementAction,
  type StaffAnnouncementRecord,
  type StaffDivisionRecord,
} from "@/lib/staff";
import { CAMP_TIMEZONE } from "@/lib/time";
import { announcementUpsertSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface AnnouncementsManagerProps {
  initialAnnouncements: StaffAnnouncementRecord[];
  divisions: StaffDivisionRecord[];
  campYear: number;
  isPreview: boolean;
}

type FilterMode = "all" | "active" | "inactive";

interface AnnouncementFormState {
  id?: string;
  title: string;
  message: string;
  division_id: string;
  action_label: string;
  action_href: string;
  expires_at: string;
  active: boolean;
}

const EMPTY_FORM: AnnouncementFormState = {
  title: "",
  message: "",
  division_id: "all",
  action_label: "",
  action_href: "",
  expires_at: "",
  active: true,
};

function isoToLocalDatetimeInput(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return formatInTimeZone(parsed, CAMP_TIMEZONE, "yyyy-MM-dd'T'HH:mm");
}

let cachedMinuteNow = 0;

function subscribeToMinuteClock(onStoreChange: () => void): () => void {
  cachedMinuteNow = Date.now();
  const id = window.setInterval(() => {
    cachedMinuteNow = Date.now();
    onStoreChange();
  }, 60_000);
  return () => window.clearInterval(id);
}

function getClientNowMs(): number {
  if (cachedMinuteNow === 0) {
    cachedMinuteNow = Date.now();
  }
  return cachedMinuteNow;
}

function getServerNowMs(): null {
  return null;
}

function formatEtDateTime(iso: string | null): string {
  if (!iso) return "No expiration";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Invalid date";
  return formatInTimeZone(parsed, CAMP_TIMEZONE, "MMM d, yyyy · h:mm a 'ET'");
}

export function AnnouncementsManager({
  initialAnnouncements,
  divisions,
  campYear,
  isPreview,
}: AnnouncementsManagerProps) {
  const [announcements, setAnnouncements] =
    useState<StaffAnnouncementRecord[]>(initialAnnouncements);
  const [filter, setFilter] = useState<FilterMode>("all");
  const nowMs = useSyncExternalStore(
    subscribeToMinuteClock,
    getClientNowMs,
    getServerNowMs
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<AnnouncementFormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [deleteTarget, setDeleteTarget] =
    useState<StaffAnnouncementRecord | null>(null);
  const [isPending, startTransition] = useTransition();

  const divisionById = useMemo(
    () => new Map(divisions.map((d) => [d.id, d])),
    [divisions]
  );

  const isExpired = (a: StaffAnnouncementRecord): boolean => {
    if (!a.expires_at || nowMs === null) return false;
    const exp = Date.parse(a.expires_at);
    return !Number.isNaN(exp) && exp < nowMs;
  };

  const isLiveBanner = (a: StaffAnnouncementRecord): boolean =>
    a.active && !isExpired(a);

  const filtered = useMemo(() => {
    return announcements.filter((item) => {
      const live = item.active && !isExpired(item);
      if (filter === "active") return live;
      if (filter === "inactive") return !live;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [announcements, filter, nowMs]);

  const liveCount = useMemo(
    () =>
      announcements.filter((item) => item.active && !isExpired(item)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [announcements, nowMs]
  );

  const openCreateSheet = () => {
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setSheetOpen(true);
  };

  const openEditSheet = (item: StaffAnnouncementRecord) => {
    setForm({
      id: item.id,
      title: item.title,
      message: item.message,
      division_id: item.division_id ? String(item.division_id) : "all",
      action_label: item.action_label ?? "",
      action_href: item.action_href ?? "",
      expires_at: isoToLocalDatetimeInput(item.expires_at),
      active: item.active,
    });
    setFieldErrors({});
    setSheetOpen(true);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const expiresIso = form.expires_at.trim()
      ? `${form.expires_at.trim()}:00-04:00`
      : null;

    const rawInput = {
      id: form.id,
      camp_year: campYear,
      title: form.title,
      message: form.message,
      division_id: form.division_id === "all" ? null : Number(form.division_id),
      action_label: form.action_label,
      action_href: form.action_href,
      active: form.active,
      expires_at: expiresIso,
    };

    const parsed = announcementUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      toast.error("Please fix the highlighted announcement fields.");
      return;
    }

    const previous = announcements;
    const optimisticId = form.id ?? crypto.randomUUID();
    const optimistic: StaffAnnouncementRecord = {
      id: optimisticId,
      camp_year: campYear,
      title: parsed.data.title,
      message: parsed.data.message,
      division_id: parsed.data.division_id,
      action_label: parsed.data.action_label,
      action_href: parsed.data.action_href,
      active: parsed.data.active,
      expires_at: parsed.data.expires_at,
      created_at: form.id
        ? (previous.find((a) => a.id === form.id)?.created_at ??
          new Date().toISOString())
        : new Date().toISOString(),
    };

    setAnnouncements((prev) =>
      form.id
        ? prev.map((a) => (a.id === form.id ? optimistic : a))
        : [optimistic, ...prev]
    );
    setSheetOpen(false);

    startTransition(async () => {
      const res = await upsertAnnouncementAction(rawInput);
      if (!res.ok) {
        setAnnouncements(previous);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setSheetOpen(true);
        toast.error(res.error);
        return;
      }
      if (res.data?.id && res.data.id !== optimisticId) {
        setAnnouncements((prev) =>
          prev.map((a) =>
            a.id === optimisticId ? { ...a, id: res.data!.id! } : a
          )
        );
      }
      toast.success(res.message);
    });
  };

  const handleToggleActive = (item: StaffAnnouncementRecord) => {
    const previous = announcements;
    const nextActive = !item.active;
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === item.id ? { ...a, active: nextActive } : a))
    );

    startTransition(async () => {
      const res = await upsertAnnouncementAction({
        id: item.id,
        camp_year: item.camp_year,
        title: item.title,
        message: item.message,
        division_id: item.division_id,
        action_label: item.action_label,
        action_href: item.action_href,
        active: nextActive,
        expires_at: item.expires_at,
      });

      if (!res.ok) {
        setAnnouncements(previous);
        toast.error(res.error);
        return;
      }
      toast.success(
        nextActive ? "Announcement activated." : "Announcement paused."
      );
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const previous = announcements;
    setAnnouncements((prev) => prev.filter((a) => a.id !== target.id));
    setDeleteTarget(null);

    startTransition(async () => {
      const res = await deleteAnnouncementAction({ id: target.id });
      if (!res.ok) {
        setAnnouncements(previous);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  return (
    <div className="space-y-6">
      {/* Filter & Actions Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${announcements.length})` },
              { id: "active", label: `Active (${liveCount})` },
              {
                id: "inactive",
                label: `Paused / Expired (${announcements.length - liveCount})`,
              },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              aria-pressed={filter === pill.id}
              className={cn(
                "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === pill.id
                  ? "border-gold-400 bg-gold-shine text-space-950"
                  : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <Button
          variant="primary"
          size="sm"
          leadingIcon={<Plus className="size-4" aria-hidden="true" />}
          onClick={openCreateSheet}
        >
          New Announcement
        </Button>
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
          <Megaphone className="size-8 text-gold-400" aria-hidden="true" />
          <h2 className="type-h3 text-ink-50">No announcements here</h2>
          <p className="max-w-md text-sm text-ink-300">
            Post a banner to show important updates on Student and Parent
            dashboards.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const expired = isExpired(item);
            const live = isLiveBanner(item);
            const targetDivision = item.division_id
              ? (divisionById.get(item.division_id)?.name ?? "Division")
              : "All Divisions";

            return (
              <article
                key={item.id}
                className={cn(
                  "rounded-2xl border border-white/10 bg-space-800/75 p-5 transition-colors",
                  live && "border-l-4 border-l-gold-500"
                )}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {live ? (
                        <StatusBadge variant="approved" dot>
                          Live Banner
                        </StatusBadge>
                      ) : expired ? (
                        <StatusBadge variant="pending">Expired</StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">Paused</StatusBadge>
                      )}
                      <StatusBadge variant="info">{targetDivision}</StatusBadge>
                      {isPreview && (
                        <span className="text-xs text-ink-500">Preview</span>
                      )}
                    </div>

                    <h2 className="font-heading text-lg font-bold text-ink-50">
                      {item.title}
                    </h2>
                    <p className="max-w-prose text-sm leading-relaxed text-ink-300">
                      {item.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-ink-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock
                          className="size-3.5 text-cyan-400"
                          aria-hidden="true"
                        />
                        Expires: {formatEtDateTime(item.expires_at)}
                      </span>
                      {item.action_label && item.action_href && (
                        <span className="inline-flex items-center gap-1 text-cyan-400">
                          <ExternalLink
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          CTA: &ldquo;{item.action_label}&rdquo; →{" "}
                          {item.action_href}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleToggleActive(item)}
                    >
                      {item.active ? "Pause" : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => openEditSheet(item)}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="danger"
                      size="icon-sm"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Slide-Over Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="flex h-full flex-col overflow-hidden"
        >
          <SheetHeader>
            <SheetTitle>
              {form.id ? "Edit Announcement" : "Create Announcement"}
            </SheetTitle>
            <SheetDescription>
              Announcements appear as a gold-accented banner across Student and
              Parent dashboards.
            </SheetDescription>
          </SheetHeader>

          <form
            id="announcement-editor-form"
            onSubmit={handleSave}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1"
          >
            <Field
              id="ann-title"
              label="Headline"
              required
              error={fieldErrors.title}
            >
              <Input
                id="ann-title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Welcome to Week 1 — Discover!"
                error={Boolean(fieldErrors.title)}
              />
            </Field>

            <Field
              id="ann-message"
              label="Message"
              required
              error={fieldErrors.message}
            >
              <Textarea
                id="ann-message"
                rows={4}
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Keep it short and clear for parents and kids..."
                error={Boolean(fieldErrors.message)}
              />
            </Field>

            <Field
              id="ann-division"
              label="Target Audience"
              error={fieldErrors.division_id}
            >
              <Select
                value={form.division_id}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, division_id: value }))
                }
              >
                <SelectTrigger id="ann-division">
                  <SelectValue placeholder="All Divisions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    All Divisions (Every Family)
                  </SelectItem>
                  {divisions.map((division) => (
                    <SelectItem key={division.id} value={String(division.id)}>
                      {division.name} ({division.recommended_grades})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="ann-action-label"
                label="Button Label"
                hint="Optional link button"
                error={fieldErrors.action_label}
              >
                <Input
                  id="ann-action-label"
                  value={form.action_label}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      action_label: e.target.value,
                    }))
                  }
                  placeholder="e.g., View Schedule"
                  error={Boolean(fieldErrors.action_label)}
                />
              </Field>

              <Field
                id="ann-action-href"
                label="Button URL"
                hint="/curriculum or https://..."
                error={fieldErrors.action_href}
              >
                <Input
                  id="ann-action-href"
                  value={form.action_href}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      action_href: e.target.value,
                    }))
                  }
                  placeholder="/curriculum"
                  error={Boolean(fieldErrors.action_href)}
                />
              </Field>
            </div>

            <Field
              id="ann-expires"
              label="Expires At (US Eastern)"
              hint="Leave blank to stay active until paused."
              error={fieldErrors.expires_at}
            >
              <Input
                id="ann-expires"
                type="datetime-local"
                value={form.expires_at}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, expires_at: e.target.value }))
                }
                error={Boolean(fieldErrors.expires_at)}
              />
            </Field>

            <div className="rounded-xl border border-white/10 bg-space-800/60 p-3.5">
              <Checkbox
                id="ann-active"
                checked={form.active}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, active: checked === true }))
                }
                label="Publish immediately"
                description="Show this banner on dashboards right away."
              />
            </div>

            {/* Google Classroom / Dashboard Banner Note */}
            <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/8 p-3.5 text-xs leading-relaxed text-ink-300">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-cyan-400">
                <Mail className="size-3.5" aria-hidden="true" />
                <span>Share Updates in Google Classroom</span>
              </div>
              Published banners appear on Student and Parent dashboards. For
              email reminders or assignment updates, post directly in your
              division&apos;s Google Classroom.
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
              form="announcement-editor-form"
              variant="primary"
              size="sm"
              loading={isPending}
            >
              {form.id ? "Save Announcement" : "Publish Announcement"}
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
            <DialogTitle>Delete Announcement?</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <strong className="text-ink-50">{deleteTarget?.title}</strong>? It
              will immediately disappear from student and parent dashboards.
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
              Delete Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
