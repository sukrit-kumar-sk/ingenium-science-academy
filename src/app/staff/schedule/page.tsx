import { Suspense } from "react";
import type { Metadata } from "next";
import { ScheduleManager } from "@/components/staff/schedule-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Subjects & Schedule | Staff",
  description:
    "Manage the 10-day Week 1 Discover and Week 2 Apply camp curriculum.",
  robots: { index: false, follow: false },
};

async function StaffScheduleContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Subjects & Schedule"
      description="Add, edit, or reorder the 10 daily subjects across Week 1 (Discover) and Week 2 (Apply)."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <ScheduleManager
        initialSubjects={data.subjects}
        teachers={data.teachers}
        campYear={data.settings.campYear}
      />
    </StaffShell>
  );
}

export default function StaffSchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading schedule manager" />
        </div>
      }
    >
      <StaffScheduleContent />
    </Suspense>
  );
}
