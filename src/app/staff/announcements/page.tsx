import { Suspense } from "react";
import type { Metadata } from "next";
import { AnnouncementsManager } from "@/components/staff/announcements-manager";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Announcements · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffAnnouncementsContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Announcements"
      description="Publish, schedule, or pause announcement banners shown on Student and Parent dashboards."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <AnnouncementsManager
        initialAnnouncements={data.announcements}
        divisions={data.divisions}
        campYear={data.settings.campYear}
        isPreview={data.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffAnnouncementsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading announcements" />
        </div>
      }
    >
      <StaffAnnouncementsContent />
    </Suspense>
  );
}
