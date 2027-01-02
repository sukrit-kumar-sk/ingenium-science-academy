import { Suspense } from "react";
import type { Metadata } from "next";
import { HomeworkManager } from "@/components/staff/homework-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Google Classroom · Staff Console",
  description:
    "Manage Google Classroom links and join codes for each camp division.",
  robots: { index: false, follow: false },
};

async function StaffHomeworkContent() {
  const staffData = await getStaffDashboardData();

  const pendingCount = staffData.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = staffData.messages.filter(
    (m) => !m.is_read
  ).length;

  return (
    <StaffShell
      title="Assignments Are on Google Classroom"
      description="All homework, quizzes, grading, materials, and class recordings are managed directly inside each division's Google Classroom."
      isPreview={staffData.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <HomeworkManager
        divisions={staffData.divisions}
        isPreview={staffData.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffHomeworkPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading Google Classroom hub" />
        </div>
      }
    >
      <StaffHomeworkContent />
    </Suspense>
  );
}
