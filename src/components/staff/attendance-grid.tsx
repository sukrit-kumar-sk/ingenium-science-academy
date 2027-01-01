"use client";

import { useMemo, useState, useTransition } from "react";
import { Award, Check, CheckCheck, Users, X } from "lucide-react";
import { Button, StatusBadge, toast } from "@/components/ui";
import {
  markBulkAttendanceAction,
  toggleAttendanceAction,
  type AttendanceSessionColumn,
  type AttendanceStudentRow,
} from "@/lib/attendance";
import { isCertificateEligible } from "@/lib/gamification";
import type { StaffDivisionRecord } from "@/lib/staff/preview-data";
import { cn } from "@/lib/utils";

export interface AttendanceGridProps {
  initialStudents: AttendanceStudentRow[];
  divisions: StaffDivisionRecord[];
  sessionsByDivision: Record<number, AttendanceSessionColumn[]>;
  certificateMinAttendance: number;
  isPreview: boolean;
}

export function AttendanceGrid({
  initialStudents,
  divisions,
  sessionsByDivision,
  certificateMinAttendance,
  isPreview,
}: AttendanceGridProps) {
  const [selectedDivisionId, setSelectedDivisionId] = useState<number>(
    divisions[0]?.id ?? 1
  );
  const [students, setStudents] =
    useState<AttendanceStudentRow[]>(initialStudents);
  const [isPending, startTransition] = useTransition();

  const columns = useMemo(
    () => sessionsByDivision[selectedDivisionId] ?? [],
    [sessionsByDivision, selectedDivisionId]
  );

  const visibleStudents = useMemo(
    () => students.filter((s) => s.divisionId === selectedDivisionId),
    [students, selectedDivisionId]
  );

  const eligibleCount = useMemo(
    () => visibleStudents.filter((s) => s.certificateEligible).length,
    [visibleStudents]
  );

  const handleToggle = (
    student: AttendanceStudentRow,
    sessionId: number,
    currentlyPresent: boolean
  ) => {
    const nextPresent = !currentlyPresent;
    const previous = students;

    setStudents((prev) =>
      prev.map((row) => {
        if (row.studentId !== student.studentId) return row;
        const set = new Set(row.presentSessionIds);
        if (nextPresent) set.add(sessionId);
        else set.delete(sessionId);
        const nextIds = Array.from(set);
        return {
          ...row,
          presentSessionIds: nextIds,
          attendedCount: nextIds.length,
          certificateEligible: isCertificateEligible(
            nextIds.length,
            certificateMinAttendance
          ),
        };
      })
    );

    startTransition(async () => {
      const res = await toggleAttendanceAction({
        sessionId,
        studentId: student.studentId,
        present: nextPresent,
      });

      if (!res.ok) {
        setStudents(previous);
        toast.error(res.error);
        return;
      }

      if (res.badgesAwardedCount && res.badgesAwardedCount > 0) {
        toast.success(
          `Marked ${student.firstName} present — ${res.badgesAwardedCount} subject badge unlocked!`
        );
      }
    });
  };

  const handleMarkAllPresent = (col: AttendanceSessionColumn) => {
    if (visibleStudents.length === 0) return;
    const studentIds = visibleStudents.map((s) => s.studentId);
    const previous = students;

    setStudents((prev) =>
      prev.map((row) => {
        if (row.divisionId !== selectedDivisionId) return row;
        const set = new Set(row.presentSessionIds);
        set.add(col.sessionId);
        const nextIds = Array.from(set);
        return {
          ...row,
          presentSessionIds: nextIds,
          attendedCount: nextIds.length,
          certificateEligible: isCertificateEligible(
            nextIds.length,
            certificateMinAttendance
          ),
        };
      })
    );

    startTransition(async () => {
      const res = await markBulkAttendanceAction({
        sessionId: col.sessionId,
        studentIds,
        present: true,
      });

      if (!res.ok) {
        setStudents(previous);
        toast.error(res.error);
        return;
      }
      toast.success(
        `Marked all ${studentIds.length} students present for Day ${col.dayNumber}.`
      );
    });
  };

  return (
    <div className="space-y-5">
      {/* Division Filter Tabs + Summary */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter attendance by division"
          className="flex flex-wrap items-center gap-2"
        >
          {divisions.map((div) => {
            const active = div.id === selectedDivisionId;
            const divCount = students.filter(
              (s) => s.divisionId === div.id
            ).length;
            return (
              <button
                key={div.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDivisionId(div.id)}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all",
                  active
                    ? "border-gold-400 bg-gold-shine text-space-950 shadow-glow-gold"
                    : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
                )}
              >
                <span>{div.name}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px]",
                    active ? "bg-space-950/15" : "bg-space-950/60"
                  )}
                >
                  {divCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <StatusBadge variant="approved">
            <Award className="size-3.5" aria-hidden="true" />
            {eligibleCount} / {visibleStudents.length} Certificate Eligible (≥{" "}
            {certificateMinAttendance}/10)
          </StatusBadge>
          {isPreview && <StatusBadge variant="info">Preview Mode</StatusBadge>}
        </div>
      </div>

      {/* Dense 10-Day Attendance Matrix */}
      {visibleStudents.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
          <Users className="size-8 text-cyan-400" aria-hidden="true" />
          <h2 className="type-h3 text-ink-50">No students in this division</h2>
          <p className="max-w-md text-sm text-ink-300">
            Approved campers will appear in this attendance grid automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-space-900/90 text-[11px] font-semibold tracking-wider text-ink-300 uppercase">
                  <th className="sticky left-0 z-10 min-w-[190px] border-r border-white/10 bg-space-900/95 px-4 py-3">
                    Student
                  </th>
                  {columns.map((col) => (
                    <th key={col.sessionId} className="px-2 py-2.5 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <span
                          className="font-heading text-xs font-bold"
                          style={{ color: col.accentColor }}
                        >
                          D{col.dayNumber}
                        </span>
                        <span className="max-w-[68px] truncate text-[10px] font-normal text-ink-300 normal-case">
                          {col.subjectTitle}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          title={`Mark all present for Day ${col.dayNumber}: ${col.subjectTitle}`}
                          onClick={() => handleMarkAllPresent(col)}
                          className="h-6 rounded-md border border-white/10 px-1.5 text-[10px] font-semibold text-cyan-400 hover:border-cyan-400/40"
                        >
                          <CheckCheck className="size-3" aria-hidden="true" />
                          All
                        </Button>
                      </div>
                    </th>
                  ))}
                  <th className="min-w-[140px] border-l border-white/10 px-4 py-3 text-center">
                    Total &amp; Cert
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {visibleStudents.map((student) => (
                  <tr
                    key={student.studentId}
                    className="transition-colors hover:bg-space-700/35"
                  >
                    <td className="sticky left-0 z-10 border-r border-white/10 bg-space-800/95 px-4 py-3">
                      <p className="truncate font-semibold text-ink-50">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="text-xs text-ink-300">
                        Grade {student.grade} · @{student.username}
                      </p>
                    </td>
                    {columns.map((col) => {
                      const isPresent = student.presentSessionIds.includes(
                        col.sessionId
                      );
                      return (
                        <td
                          key={col.sessionId}
                          className="px-2 py-2.5 text-center"
                        >
                          <button
                            type="button"
                            disabled={isPending}
                            aria-pressed={isPresent}
                            aria-label={`${student.firstName} ${student.lastName} Day ${col.dayNumber} (${col.subjectTitle}): ${
                              isPresent ? "Present" : "Absent"
                            }. Click to toggle.`}
                            onClick={() =>
                              handleToggle(student, col.sessionId, isPresent)
                            }
                            className={cn(
                              "mx-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                              isPresent
                                ? "border-success/50 bg-success/20 text-success hover:bg-success/30"
                                : "border-white/10 bg-space-900/70 text-ink-500 hover:border-cyan-400/40 hover:text-ink-300"
                            )}
                          >
                            {isPresent ? (
                              <Check
                                className="size-4 stroke-[2.75]"
                                aria-hidden="true"
                              />
                            ) : (
                              <X className="size-4" aria-hidden="true" />
                            )}
                          </button>
                        </td>
                      );
                    })}
                    <td className="border-l border-white/10 px-4 py-3 text-center whitespace-nowrap">
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-heading text-sm font-bold text-ink-50 tabular-nums">
                          {student.attendedCount} / 10
                        </span>
                        <StatusBadge
                          variant={
                            student.certificateEligible ? "approved" : "neutral"
                          }
                        >
                          {student.certificateEligible
                            ? "Cert Ready"
                            : `${Math.max(certificateMinAttendance - student.attendedCount, 0)} more`}
                        </StatusBadge>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
