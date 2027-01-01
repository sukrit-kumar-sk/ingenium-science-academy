"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  KeyRound,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { PasswordInput } from "@/components/auth";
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
  GlassCard,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  toast,
} from "@/components/ui";
import { formatGradeLabel } from "@/lib/registration";
import {
  resetStudentPasswordAction,
  updateRegistrationStatusAction,
  type StaffDivisionRecord,
  type StaffRegistrationRecord,
} from "@/lib/staff";
import { resetStudentPasswordSchema } from "@/lib/validation";
import type { RegistrationStatus } from "@/types";
import { cn } from "@/lib/utils";

export interface RegistrationsManagerProps {
  initialRegistrations: StaffRegistrationRecord[];
  divisions: StaffDivisionRecord[];
}

const STATUS_FILTERS: readonly {
  value: "all" | RegistrationStatus;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "waitlist", label: "Waitlist" },
  { value: "rejected", label: "Rejected" },
] as const;

function formatConsentLabel(type: string): string {
  if (type === "parental_registration") return "Parental Consent";
  if (type === "photo_recording") return "Photo & Recording";
  if (type === "code_of_conduct") return "Code of Conduct";
  return type;
}

/**
 * Staff Registrations Manager (DESIGN.md §9.10 & J8):
 * Dense 44px table, search, division/status filters, bulk select + Approve/Waitlist/Reject,
 * slide-over detail Sheet, Reset Student Password Dialog, and CSV export.
 */
export function RegistrationsManager({
  initialRegistrations,
  divisions,
}: RegistrationsManagerProps) {
  const [registrations, setRegistrations] =
    useState<StaffRegistrationRecord[]>(initialRegistrations);
  const [search, setSearch] = useState("");
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | RegistrationStatus>(
    "all"
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState(false);

  // Destructive Reject confirmation dialog state
  const [rejectTargetIds, setRejectTargetIds] = useState<string[] | null>(null);

  // Reset student password dialog state
  const [passwordTarget, setPasswordTarget] =
    useState<StaffRegistrationRecord | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>(
    {}
  );
  const [passwordSaving, setPasswordSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((reg) => {
      if (
        divisionFilter !== "all" &&
        String(reg.division_id) !== divisionFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && reg.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        reg.first_name,
        reg.last_name,
        reg.username,
        reg.parent_name,
        reg.parent_email,
        reg.google_email ?? "",
        reg.division_name,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [registrations, search, divisionFilter, statusFilter]);

  const activeStudent = useMemo(
    () => registrations.find((r) => r.id === activeStudentId) ?? null,
    [registrations, activeStudentId]
  );

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((r) => selectedIds.has(r.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((r) => r.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const applyStatusUpdate = async (
    studentIds: string[],
    status: RegistrationStatus
  ) => {
    if (studentIds.length === 0) return;
    const previous = registrations;
    setBusyStatus(true);

    // Optimistic update
    const idSet = new Set(studentIds);
    setRegistrations((prev) =>
      prev.map((r) => (idSet.has(r.id) ? { ...r, status } : r))
    );

    const result = await updateRegistrationStatusAction({
      studentIds,
      status,
    });

    setBusyStatus(false);

    if (!result.ok) {
      setRegistrations(previous);
      toast.error(result.error);
      return;
    }

    toast.success(result.message);
    setSelectedIds(new Set());
  };

  const handleConfirmReject = async () => {
    if (!rejectTargetIds) return;
    const ids = rejectTargetIds;
    setRejectTargetIds(null);
    await applyStatusUpdate(ids, "rejected");
  };

  const handlePasswordResetSubmit = async () => {
    if (!passwordTarget) return;
    setPasswordErrors({});

    const parsed = resetStudentPasswordSchema.safeParse({
      studentId: passwordTarget.id,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!errs[key]) errs[key] = issue.message;
      }
      setPasswordErrors(errs);
      return;
    }

    setPasswordSaving(true);
    const result = await resetStudentPasswordAction(parsed.data);
    setPasswordSaving(false);

    if (!result.ok) {
      if (result.fieldErrors) {
        const errs: Record<string, string> = {};
        Object.entries(result.fieldErrors).forEach(([k, v]) => {
          if (v) errs[k] = v;
        });
        setPasswordErrors(errs);
      }
      toast.error(result.error);
      return;
    }

    toast.success(result.message);
    setPasswordTarget(null);
    setNewPassword("");
    setConfirmPassword("");
  };

  const exportUrl =
    divisionFilter !== "all"
      ? `/api/staff/registrations/export?divisionId=${encodeURIComponent(divisionFilter)}`
      : "/api/staff/registrations/export";

  return (
    <div className="flex flex-col gap-5">
      {/* Search, Filters & Export Toolbar */}
      <GlassCard className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <Input
              aria-label="Search registrations"
              placeholder="Search student, username, parent, or Google email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 pl-10 text-sm"
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<Download className="size-4" aria-hidden="true" />}
            asChild
          >
            <a href={exportUrl} download>
              Export CSV
            </a>
          </Button>
        </div>

        {/* Division + Status Filter Pills */}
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
            aria-label="Filter by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_FILTERS.map((sf) => {
              const count =
                sf.value === "all"
                  ? registrations.length
                  : registrations.filter((r) => r.status === sf.value).length;
              return (
                <button
                  key={sf.value}
                  type="button"
                  onClick={() => setStatusFilter(sf.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    statusFilter === sf.value
                      ? "border-gold-500 bg-gold-500/15 text-gold-400"
                      : "border-white/10 bg-space-900/60 text-ink-300 hover:text-ink-50"
                  )}
                >
                  {sf.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div
          role="region"
          aria-label="Bulk registration actions"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/35 bg-gold-500/10 px-4 py-3 backdrop-blur-md"
        >
          <p className="font-heading text-sm font-semibold text-gold-400">
            {selectedIds.size} registration{selectedIds.size === 1 ? "" : "s"}{" "}
            selected
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={busyStatus}
              onClick={() =>
                applyStatusUpdate(Array.from(selectedIds), "approved")
              }
              leadingIcon={
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              }
            >
              Approve Selected
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={busyStatus}
              onClick={() =>
                applyStatusUpdate(Array.from(selectedIds), "waitlist")
              }
              leadingIcon={<Clock className="size-3.5" aria-hidden="true" />}
            >
              Waitlist
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyStatus}
              onClick={() => setRejectTargetIds(Array.from(selectedIds))}
              leadingIcon={<XCircle className="size-3.5" aria-hidden="true" />}
            >
              Reject
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Dense 44px Registrations Table */}
      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-white/10 bg-space-800/95 text-xs font-semibold tracking-[0.06em] text-ink-300 uppercase">
              <tr className="h-[44px]">
                <th className="w-11 px-4">
                  <Checkbox
                    aria-label="Select all visible registrations"
                    checked={allFilteredSelected}
                    onCheckedChange={toggleSelectAll}
                  />
                </th>
                <th className="px-3">Student</th>
                <th className="px-3">Grade</th>
                <th className="px-3">Division</th>
                <th className="px-3">Parent</th>
                <th className="px-3">Google Email</th>
                <th className="px-3">Status</th>
                <th className="px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-sm text-ink-300"
                  >
                    No registrations match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((reg) => (
                  <tr
                    key={reg.id}
                    className="h-[44px] transition-colors hover:bg-space-700/35"
                  >
                    <td className="px-4 py-2">
                      <Checkbox
                        aria-label={`Select ${reg.first_name} ${reg.last_name}`}
                        checked={selectedIds.has(reg.id)}
                        onCheckedChange={() => toggleSelectOne(reg.id)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setActiveStudentId(reg.id)}
                        className="text-left hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-400"
                      >
                        <p className="font-heading font-semibold text-ink-50">
                          {reg.first_name} {reg.last_name}
                        </p>
                        <p className="font-mono text-xs text-ink-300">
                          @{reg.username}
                        </p>
                      </button>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-ink-300">
                      {formatGradeLabel(reg.grade)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-ink-50">
                      {reg.division_name}
                    </td>
                    <td className="px-3 py-2">
                      <p className="text-ink-50">{reg.parent_name}</p>
                      <p className="text-xs text-ink-300">{reg.parent_email}</p>
                    </td>
                    <td className="px-3 py-2 text-xs text-ink-300">
                      {reg.google_email ?? (
                        <span className="text-ink-500">None</span>
                      )}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <StatusBadge variant={reg.status} dot>
                        {reg.status}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {reg.status !== "approved" && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Approve ${reg.first_name} ${reg.last_name}`}
                            disabled={busyStatus}
                            onClick={() =>
                              applyStatusUpdate([reg.id], "approved")
                            }
                            className="text-success hover:bg-success/15 hover:text-success"
                          >
                            <CheckCircle2 className="size-4" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Reset password for ${reg.first_name} ${reg.last_name}`}
                          onClick={() => {
                            setPasswordTarget(reg);
                            setNewPassword("");
                            setConfirmPassword("");
                            setPasswordErrors({});
                          }}
                        >
                          <KeyRound className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`View details for ${reg.first_name} ${reg.last_name}`}
                          onClick={() => setActiveStudentId(reg.id)}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Row Detail Slide-Over Sheet */}
      <Sheet
        open={Boolean(activeStudent)}
        onOpenChange={(open) => {
          if (!open) setActiveStudentId(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-lg"
        >
          {activeStudent && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <StatusBadge variant={activeStudent.status} dot>
                    {activeStudent.status}
                  </StatusBadge>
                  <span className="font-mono text-xs text-cyan-400">
                    @{activeStudent.username}
                  </span>
                </div>
                <SheetTitle>
                  {activeStudent.first_name} {activeStudent.last_name}
                </SheetTitle>
                <SheetDescription>
                  {formatGradeLabel(activeStudent.grade)} ·{" "}
                  {activeStudent.division_name}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-5 text-sm">
                {/* Quick Status Controls */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={busyStatus || activeStudent.status === "approved"}
                    onClick={() =>
                      applyStatusUpdate([activeStudent.id], "approved")
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={busyStatus || activeStudent.status === "waitlist"}
                    onClick={() =>
                      applyStatusUpdate([activeStudent.id], "waitlist")
                    }
                  >
                    Waitlist
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={busyStatus || activeStudent.status === "rejected"}
                    onClick={() => setRejectTargetIds([activeStudent.id])}
                  >
                    Reject
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leadingIcon={
                      <KeyRound className="size-3.5" aria-hidden="true" />
                    }
                    onClick={() => {
                      setPasswordTarget(activeStudent);
                      setNewPassword("");
                      setConfirmPassword("");
                      setPasswordErrors({});
                    }}
                  >
                    Reset Password
                  </Button>
                </div>

                {/* Student Profile */}
                <section className="rounded-xl border border-white/10 bg-space-900/70 p-4">
                  <h3 className="font-heading text-xs font-semibold tracking-[0.1em] text-cyan-400 uppercase">
                    Student Information
                  </h3>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-ink-500">Birth Date</dt>
                      <dd className="mt-0.5 text-ink-50">
                        {activeStudent.birth_date}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-500">School</dt>
                      <dd className="mt-0.5 text-ink-50">
                        {activeStudent.school ?? "Not provided"}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-ink-500">Google Email (Optional)</dt>
                      <dd className="mt-0.5 text-ink-50">
                        {activeStudent.google_email ??
                          "None — will join with parent account / Meet link"}
                      </dd>
                    </div>
                    {activeStudent.interests && (
                      <div className="col-span-2">
                        <dt className="text-ink-500">Science Interests</dt>
                        <dd className="mt-0.5 text-ink-300">
                          {activeStudent.interests}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                {/* Parent & Emergency Contact */}
                <section className="rounded-xl border border-white/10 bg-space-900/70 p-4">
                  <h3 className="font-heading text-xs font-semibold tracking-[0.1em] text-cyan-400 uppercase">
                    Parent &amp; Emergency Contact
                  </h3>
                  <dl className="mt-3 space-y-2.5 text-xs">
                    <div>
                      <dt className="text-ink-500">Parent / Guardian</dt>
                      <dd className="mt-0.5 text-ink-50">
                        {activeStudent.parent_name} ·{" "}
                        {activeStudent.parent_email}
                        {activeStudent.parent_phone
                          ? ` · ${activeStudent.parent_phone}`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-500">Emergency Contact</dt>
                      <dd className="mt-0.5 text-ink-50">
                        {activeStudent.emergency_contact_name ?? "Not provided"}
                        {activeStudent.emergency_contact_phone
                          ? ` · ${activeStudent.emergency_contact_phone}`
                          : ""}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Recorded Consents */}
                <section className="rounded-xl border border-white/10 bg-space-900/70 p-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className="size-4 text-gold-400"
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-xs font-semibold tracking-[0.1em] text-cyan-400 uppercase">
                      Recorded Consents
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs">
                    {activeStudent.consents.map((c, idx) => (
                      <li
                        key={`${c.consent_type}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/8 bg-space-800/60 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium text-ink-50">
                            {formatConsentLabel(c.consent_type)}
                          </p>
                          <p className="text-[11px] text-ink-500">
                            {c.accepted_at.slice(0, 10)} · {c.policy_version}
                          </p>
                        </div>
                        <StatusBadge
                          variant={c.accepted ? "approved" : "neutral"}
                        >
                          {c.accepted ? "Accepted" : "Declined"}
                        </StatusBadge>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Destructive Reject Confirmation Dialog */}
      <Dialog
        open={Boolean(rejectTargetIds)}
        onOpenChange={(open) => {
          if (!open) setRejectTargetIds(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject registration?</DialogTitle>
            <DialogDescription>
              This will mark {rejectTargetIds?.length ?? 0} registration
              {rejectTargetIds?.length === 1 ? "" : "s"} as rejected and prevent
              access to student class links. You can change the status again
              later if needed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRejectTargetIds(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              loading={busyStatus}
              onClick={handleConfirmReject}
            >
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Student Password Dialog */}
      <Dialog
        open={Boolean(passwordTarget)}
        onOpenChange={(open) => {
          if (!open) setPasswordTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Student Password</DialogTitle>
            <DialogDescription>
              Set a new login password for{" "}
              {passwordTarget
                ? `${passwordTarget.first_name} ${passwordTarget.last_name} (@${passwordTarget.username})`
                : "this student"}
              .
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 flex flex-col gap-4">
            <Field
              id="staff-reset-student-pw"
              label="New Student Password"
              required
              hint="At least 6 characters."
              error={passwordErrors.newPassword}
            >
              <PasswordInput
                id="staff-reset-student-pw"
                autoComplete="new-password"
                value={newPassword}
                error={Boolean(passwordErrors.newPassword)}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>

            <Field
              id="staff-reset-student-pw-confirm"
              label="Confirm New Password"
              required
              error={passwordErrors.confirmPassword}
            >
              <PasswordInput
                id="staff-reset-student-pw-confirm"
                autoComplete="new-password"
                value={confirmPassword}
                error={Boolean(passwordErrors.confirmPassword)}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Field>
          </div>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPasswordTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={passwordSaving}
              onClick={handlePasswordResetSubmit}
            >
              Save New Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
