import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeworkMissionView } from "@/components/student/homework-mission-view";
import { AtomSpinner } from "@/components/ui";
import { getStudentHomeworkMission } from "@/lib/homework/data";

export const metadata: Metadata = {
  title: "Homework Mission | Mission Control",
  description:
    "Interactive student science mission and quiz for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StudentHomeworkDayPageProps {
  params: Promise<{ day: string }>;
}

async function StudentHomeworkDayContent({
  params,
}: StudentHomeworkDayPageProps) {
  const { day } = await params;
  const dayNumber = Number.parseInt(day, 10);
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 10) {
    notFound();
  }

  const data = await getStudentHomeworkMission(dayNumber);
  if (!data) {
    notFound();
  }

  return <HomeworkMissionView data={data} />;
}

export default function StudentHomeworkDayPage(
  props: StudentHomeworkDayPageProps
) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Loading science mission" />
        </div>
      }
    >
      <StudentHomeworkDayContent params={props.params} />
    </Suspense>
  );
}
