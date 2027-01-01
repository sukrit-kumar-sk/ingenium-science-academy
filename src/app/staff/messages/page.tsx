import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagesInbox } from "@/components/staff/messages-inbox";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Messages · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffMessagesContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Messages Inbox"
      description="Read and respond to inquiries submitted through the public Contact form."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <MessagesInbox
        initialMessages={data.messages}
        isPreview={data.isPreview}
      />
    </StaffShell>
  );
}

export default function StaffMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading messages inbox" />
        </div>
      }
    >
      <StaffMessagesContent />
    </Suspense>
  );
}
