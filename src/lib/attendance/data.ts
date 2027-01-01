import { getCurrentUserContext } from "@/lib/auth/session";
import { isCertificateEligible } from "@/lib/gamification/engine";
import { getStaffDashboardData } from "@/lib/staff/data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getPreviewStaffAttendancePageData,
  type AttendanceSessionColumn,
  type AttendanceStudentRow,
  type StaffAttendancePageData,
} from "./preview-data";

/**
 * Server-only loader for `/staff/attendance`.
 * Enforces verified `role === 'staff'` in live mode via `getStaffDashboardData()`.
 */
export async function getStaffAttendancePageData(): Promise<StaffAttendancePageData> {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return getPreviewStaffAttendancePageData();
  }

  const staff = await getStaffDashboardData();
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewStaffAttendancePageData();
  }

  const minAttendance = staff.settings.certificateMinAttendance;
  const subjectById = new Map(staff.subjects.map((s) => [s.id, s]));

  const sessionsByDivision: Record<number, AttendanceSessionColumn[]> = {};
  for (const division of staff.divisions) {
    sessionsByDivision[division.id] = staff.sessions
      .filter((s) => s.division_id === division.id)
      .map((s) => {
        const sub = subjectById.get(s.subject_id);
        return {
          sessionId: s.id,
          subjectId: s.subject_id,
          dayNumber: sub?.day_number ?? 1,
          date: sub?.date ?? staff.settings.campStartDate,
          week: sub?.week ?? 1,
          subjectTitle: sub?.title ?? "Science",
          accentColor: sub?.accent_color ?? "#38D6F5",
        };
      })
      .sort((a, b) => a.dayNumber - b.dayNumber);
  }

  const approvedStudents = staff.registrations.filter(
    (r) => r.status === "approved"
  );
  const studentIds = approvedStudents.map((s) => s.id);

  const { data: attendanceRows } =
    studentIds.length > 0
      ? await supabase
          .from("attendance")
          .select("session_id, student_id, present")
          .in("student_id", studentIds)
          .eq("present", true)
      : { data: [] };

  const presentByStudent = new Map<string, number[]>();
  for (const row of attendanceRows ?? []) {
    const list = presentByStudent.get(row.student_id) ?? [];
    list.push(row.session_id);
    presentByStudent.set(row.student_id, list);
  }

  const students: AttendanceStudentRow[] = approvedStudents
    .map((reg) => {
      const presentSessionIds = presentByStudent.get(reg.id) ?? [];
      return {
        studentId: reg.id,
        firstName: reg.first_name,
        lastName: reg.last_name,
        username: reg.username,
        grade: reg.grade,
        divisionId: reg.division_id,
        divisionName: reg.division_name,
        presentSessionIds,
        attendedCount: presentSessionIds.length,
        certificateEligible: isCertificateEligible(
          presentSessionIds.length,
          minAttendance
        ),
      };
    })
    .sort((a, b) => a.lastName.localeCompare(b.lastName));

  return {
    isPreview: false,
    certificateMinAttendance: minAttendance,
    divisions: staff.divisions,
    sessionsByDivision,
    students,
  };
}
