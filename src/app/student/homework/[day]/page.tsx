import { Suspense } from "react";
import type { Metadata } from "next";
import { HomeworkMissionView } from "@/components/student/homework-mission-view";
import { AtomSpinner } from "@/components/ui";
import { getStudentDashboardData } from "@/lib/student/data";

export const metadata: Metadata = {
  title: "Homework Moved to Google Classroom | Mission Control",
  description:
    "All homework, quizzes, and materials are on Google Classroom for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StudentHomeworkDayPageProps {
  params: Promise<{ day: string }>;
  searchParams: Promise<{ simulate?: string | string[] }>;
}

async function StudentHomeworkDayContent({
  params,
  searchParams,
}: StudentHomeworkDayPageProps) {
  const [{ day }, query] = await Promise.all([params, searchParams]);
  const parsedDay = Number.parseInt(day, 10);
  const dayNumber =
    Number.isInteger(parsedDay) && parsedDay >= 1 && parsedDay <= 10
      ? parsedDay
      : undefined;
  const simulate = Array.isArray(query.simulate)
    ? query.simulate[0]
    : query.simulate;

  const data = await getStudentDashboardData(simulate);
  return <HomeworkMissionView data={data} dayNumber={dayNumber} />;
}

export default function StudentHomeworkDayPage(
  props: StudentHomeworkDayPageProps
) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading Google Classroom info" />
        </div>
      }
    >
      <StudentHomeworkDayContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
