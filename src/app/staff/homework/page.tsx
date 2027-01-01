import { Suspense } from "react";
import type { Metadata } from "next";
import { HomeworkManager } from "@/components/staff/homework-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffHomeworkPageData } from "@/lib/homework/data";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Homework & Grading · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffHomeworkContent() {
  const [hwData, staffData] = await Promise.all([
    getStaffHomeworkPageData(),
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
      title="Homework & Grading"
      description="Build daily missions with auto-graded quizzes and review student submissions in split view (use J/K keys to move fast)."
      isPreview={hwData.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <HomeworkManager
        initialAssignments={hwData.assignments}
        initialSubmissions={hwData.submissions}
        divisions={hwData.divisions}
        subjects={hwData.subjects}
        campYear={staffData.settings.campYear}
        isPreview={hwData.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffHomeworkPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading homework console" />
        </div>
      }
    >
      <StaffHomeworkContent />
    </Suspense>
  );
}
