import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffShell } from "@/components/staff/staff-shell";
import { StaffTeamManager } from "@/components/staff/staff-team-manager";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Staff Team · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffTeamContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Staff Team & Invites"
      description="Invite fellow instructors by email and manage equal-access Staff Console permissions."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <StaffTeamManager
        initialStaffMembers={data.staffMembers}
        initialPendingInvites={data.pendingInvites}
        currentUserId={data.currentUserId}
        isPreview={data.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading staff team" />
        </div>
      }
    >
      <StaffTeamContent />
    </Suspense>
  );
}
