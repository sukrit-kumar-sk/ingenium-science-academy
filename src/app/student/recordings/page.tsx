import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentRecordingsView } from "@/components/student";
import { AtomSpinner } from "@/components/ui";
import { getStudentDashboardData } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Class Recordings | Mission Control",
  description: "Private class recordings for approved Ingenium students.",
  robots: { index: false, follow: false },
};

interface StudentSubPageProps {
  searchParams: Promise<{ simulate?: string | string[] }>;
}

async function StudentRecordingsContent({ searchParams }: StudentSubPageProps) {
  const params = await searchParams;
  const simulate = Array.isArray(params.simulate)
    ? params.simulate[0]
    : params.simulate;
  const data = await getStudentDashboardData(simulate);
  return <StudentRecordingsView data={data} />;
}

export default function StudentRecordingsPage(props: StudentSubPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading class recordings" />
        </div>
      }
    >
      <StudentRecordingsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
