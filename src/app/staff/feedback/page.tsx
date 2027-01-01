import { Suspense } from "react";
import type { Metadata } from "next";
import { FeedbackViewer } from "@/components/staff/feedback-viewer";
import { StaffShell } from "@/components/staff/staff-shell";
import { AtomSpinner } from "@/components/ui";
import { getStaffDashboardData } from "@/lib/staff/data";

export const metadata: Metadata = {
  title: "Feedback · Staff Console",
  robots: { index: false, follow: false },
};

async function StaffFeedbackContent() {
  const data = await getStaffDashboardData();
  const pendingCount = data.registrations.filter(
    (r) => r.status === "pending"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  return (
    <StaffShell
      title="Camp Feedback"
      description="Review end-of-camp ratings, parent and student suggestions, and approved public testimonials."
      isPreview={data.isPreview}
      pendingCount={pendingCount}
      unreadMessagesCount={unreadMessagesCount}
    >
      <FeedbackViewer feedback={data.feedback} isPreview={data.isPreview} />
    </StaffShell>
  );
}

export default function StaffFeedbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading feedback" />
        </div>
      }
    >
      <StaffFeedbackContent />
    </Suspense>
  );
}
