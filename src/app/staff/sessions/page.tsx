import { Suspense } from "react";
import type { Metadata } from "next";
import { SessionsManager } from "@/components/staff/sessions-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Live Sessions | Staff",
  description:
    "Manage division session times, agendas, and private Meet/Classroom/recording links.",
  robots: { index: false, follow: false },
};

async function StaffSessionsContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Sessions & Classroom Links"
      description="Configure per-day, per-division Eastern Time slots plus private Google Classroom and Google Meet links. Post recordings and materials directly in Google Classroom."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <SessionsManager
        initialSessions={data.sessions}
        subjects={data.subjects}
        divisions={data.divisions}
        campYear={data.settings.campYear}
        timezone={data.settings.timezone}
      />
    </StaffShell>
  );
}

export default function StaffSessionsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading sessions manager" />
        </div>
      }
    >
      <StaffSessionsContent />
    </Suspense>
  );
}
