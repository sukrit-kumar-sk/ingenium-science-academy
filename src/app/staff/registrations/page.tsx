import { Suspense } from "react";
import type { Metadata } from "next";
import { RegistrationsManager } from "@/components/staff/registrations-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Registrations | Staff",
  description: "Review, approve, waitlist, and export student registrations.",
  robots: { index: false, follow: false },
};

async function StaffRegistrationsContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Student Registrations"
      description="Approve or waitlist students, review parental consents, reset student passwords, and export Classroom invite CSVs."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <RegistrationsManager
        initialRegistrations={data.registrations}
        divisions={data.divisions}
      />
    </StaffShell>
  );
}

export default function StaffRegistrationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading registrations" />
        </div>
      }
    >
      <StaffRegistrationsContent />
    </Suspense>
  );
}
