import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentOverview } from "@/components/student";
import { AtomSpinner } from "@/components/ui";
import { getStudentDashboardData } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Mission Control",
  description:
    "Student Mission Control dashboard for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StudentHomePageProps {
  searchParams: Promise<{ simulate?: string | string[] }>;
}

async function StudentHomeContent({ searchParams }: StudentHomePageProps) {
  const params = await searchParams;
  const simulate = Array.isArray(params.simulate)
    ? params.simulate[0]
    : params.simulate;
  const data = await getStudentDashboardData(simulate);
  return <StudentOverview data={data} />;
}

export default function StudentDashboardPage(props: StudentHomePageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading Mission Control" />
        </div>
      }
    >
      <StudentHomeContent searchParams={props.searchParams} />
    </Suspense>
  );
}
