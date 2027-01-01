import { isCertificateEligible } from "@/lib/gamification/engine";
import {
  getPreviewStaffDashboardData,
  type StaffDivisionRecord,
} from "@/lib/staff/preview-data";

export interface AttendanceSessionColumn {
  sessionId: number;
  subjectId: number;
  dayNumber: number;
  date: string;
  week: 1 | 2;
  subjectTitle: string;
  accentColor: string;
}

export interface AttendanceStudentRow {
  studentId: string;
  firstName: string;
  lastName: string;
  username: string;
  grade: number;
  divisionId: number;
  divisionName: string;
  presentSessionIds: number[];
  attendedCount: number;
  certificateEligible: boolean;
}

export interface StaffAttendancePageData {
  isPreview: boolean;
  certificateMinAttendance: number;
  divisions: StaffDivisionRecord[];
  sessionsByDivision: Record<number, AttendanceSessionColumn[]>;
  students: AttendanceStudentRow[];
}

export function getPreviewStaffAttendancePageData(): StaffAttendancePageData {
  const staff = getPreviewStaffDashboardData();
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

  // Show approved + sample campers across all 3 divisions for easy testing
  const students: AttendanceStudentRow[] = staff.registrations
    .filter((r) => r.status === "approved" || r.status === "pending")
    .map((reg, index) => {
      const divSessions = sessionsByDivision[reg.division_id] ?? [];
      // Give first camper 9/10 (certificate eligible!), others realistic progress
      const count = index === 0 ? 9 : index === 1 ? 5 : index === 2 ? 8 : 3;
      const presentSessionIds = divSessions
        .slice(0, count)
        .map((s) => s.sessionId);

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
    });

  return {
    isPreview: true,
    certificateMinAttendance: minAttendance,
    divisions: staff.divisions,
    sessionsByDivision,
    students,
  };
}
