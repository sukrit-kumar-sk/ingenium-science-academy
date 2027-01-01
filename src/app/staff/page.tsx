import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffOverview } from "@/components/staff/staff-overview";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Staff Overview",
  description: "Ingenium Science Academy staff operations overview.",
  robots: { index: false, follow: false },
};

async function StaffOverviewContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Camp Operations Overview"
      description={`${data.settings.campName} · ${data.settings.campYear} season summary`}
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <StaffOverview data={data} />
    </StaffShell>
  );
}

export default function StaffOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading staff overview" />
        </div>
      }
    >
      <StaffOverviewContent />
    </Suspense>
  );
}
