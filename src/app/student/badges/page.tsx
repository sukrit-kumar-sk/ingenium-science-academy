import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentBadgesView } from "@/components/student";
import { AtomSpinner } from "@/components/ui";
import { getStudentDashboardData } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "My Badges & XP | Mission Control",
  description: "Student badges and XP progress for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StudentSubPageProps {
  searchParams: Promise<{ simulate?: string | string[] }>;
}

async function StudentBadgesContent({ searchParams }: StudentSubPageProps) {
  const params = await searchParams;
  const simulate = Array.isArray(params.simulate)
    ? params.simulate[0]
    : params.simulate;
  const data = await getStudentDashboardData(simulate);
  return <StudentBadgesView data={data} />;
}

export default function StudentBadgesPage(props: StudentSubPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading science badges" />
        </div>
      }
    >
      <StudentBadgesContent searchParams={props.searchParams} />
    </Suspense>
  );
}
