import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsManager } from "@/components/staff/settings-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Settings · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffSettingsContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Camp Settings"
      description="Configure camp dates, registration windows, division capacities, private Classroom codes, XP rules, and certificate thresholds."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <SettingsManager
        initialSettings={data.settings}
        initialDivisions={data.divisions}
        isPreview={data.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading camp settings" />
        </div>
      }
    >
      <StaffSettingsContent />
    </Suspense>
  );
}
