"use client";

import type { StudentDashboardData } from "@/lib/student";
import { MovedToClassroomCard } from "./moved-to-classroom-card";

export interface HomeworkMissionViewProps {
  data: StudentDashboardData;
  dayNumber?: number;
}

/**
 * Legacy `/student/homework/[day]` route kept alive as a friendly redirect
 * card directing students to Google Classroom.
 */
export function HomeworkMissionView({
  data,
  dayNumber,
}: HomeworkMissionViewProps) {
  const dayLabel = dayNumber ? `Day ${dayNumber} ` : "";
  return (
    <MovedToClassroomCard
      eyebrow={`${data.divisionName} · ${dayLabel}Homework`}
      title={`Find ${dayLabel}Work in Google Classroom!`}
      description="All homework, assignments, quizzes, class materials, and feedback are now posted directly in Google Classroom."
      classroomLink={data.classroomLink}
      classroomCode={data.classroomCode}
      isPreview={data.isPreview}
    />
  );
}
