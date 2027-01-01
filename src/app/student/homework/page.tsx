import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentHomeworkList } from "@/components/student";
import { AtomSpinner } from "@/components/ui";
import { getStudentDashboardData } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "My Homework | Mission Control",
  description: "Student homework missions for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StudentSubPageProps {
  searchParams: Promise<{ simulate?: string | string[] }>;
}

async function StudentHomeworkContent({ searchParams }: StudentSubPageProps) {
  const params = await searchParams;
  const simulate = Array.isArray(params.simulate)
    ? params.simulate[0]
    : params.simulate;
  const data = await getStudentDashboardData(simulate);
  return <StudentHomeworkList data={data} />;
}

export default function StudentHomeworkPage(props: StudentSubPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading homework missions" />
        </div>
      }
    >
      <StudentHomeworkContent searchParams={props.searchParams} />
    </Suspense>
  );
}
