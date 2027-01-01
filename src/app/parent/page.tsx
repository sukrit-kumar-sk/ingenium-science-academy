import { Suspense } from "react";
import type { Metadata } from "next";
import { ParentDashboardView } from "@/components/parent";
import { AtomSpinner } from "@/components/ui";
import { getParentDashboardData } from "@/lib/parent/data";

export const metadata: Metadata = {
  title: "Parent Dashboard",
  description:
    "Manage your children's Ingenium Science Academy registrations, attendance, homework, badges, and Classroom codes.",
  robots: { index: false, follow: false },
};

async function ParentDashboardContent() {
  const data = await getParentDashboardData();
  return <ParentDashboardView initialData={data} />;
}

export default function ParentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading parent portal" />
        </div>
      }
    >
      <ParentDashboardContent />
    </Suspense>
  );
}
