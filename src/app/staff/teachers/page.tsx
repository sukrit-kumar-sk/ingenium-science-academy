import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffShell } from "@/components/staff/staff-shell";
import { TeachersManager } from "@/components/staff/teachers-manager";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Instructors · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffTeachersContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Instructors"
      description="Manage public instructor bios, photos, fun facts, and visibility across the About and Curriculum pages."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <TeachersManager
        initialTeachers={data.teachers}
        subjects={data.subjects}
        campYear={data.settings.campYear}
        isPreview={data.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffTeachersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading instructors" />
        </div>
      }
    >
      <StaffTeachersContent />
    </Suspense>
  );
}
