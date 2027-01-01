import { Suspense } from "react";
import type { Metadata } from "next";
import { AttendanceGrid } from "@/components/staff/attendance-grid";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffAttendancePageData } from "@/lib/attendance/data";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Attendance · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffAttendanceContent() {
  const [attendanceData, staffData] = await Promise.all([
    getStaffAttendancePageData(),
    getStaffDashboardData(),
  ]);

  const pendingCount = staffData.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = staffData.messages.filter(
    (m) => !m.is_read
  ).length;

  return (
    <StaffShell
      title="Attendance Grid"
      description="Toggle daily attendance per division, bulk-mark all students present, and track automatic badge & certificate eligibility."
      isPreview={attendanceData.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <AttendanceGrid
        initialStudents={attendanceData.students}
        divisions={attendanceData.divisions}
        sessionsByDivision={attendanceData.sessionsByDivision}
        certificateMinAttendance={attendanceData.certificateMinAttendance}
        isPreview={attendanceData.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffAttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading attendance grid" />
        </div>
      }
    >
      <StaffAttendanceContent />
    </Suspense>
  );
}
