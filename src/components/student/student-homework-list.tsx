"use client";

import type { StudentDashboardData } from "@/lib/student";
import { MovedToClassroomCard } from "./moved-to-classroom-card";

export interface StudentHomeworkListProps {
  data: StudentDashboardData;
}

/**
 * Legacy `/student/homework` route kept alive as a friendly redirect card
 * directing students to Google Classroom.
 */
export function StudentHomeworkList({ data }: StudentHomeworkListProps) {
  return (
    <MovedToClassroomCard
      eyebrow={`${data.divisionName} · Homework`}
      title="Homework Is on Google Classroom!"
      description="All homework, assignments, quizzes, and teacher feedback live right in Google Classroom. Click the button below to open your class!"
      classroomLink={data.classroomLink}
      classroomCode={data.classroomCode}
      isPreview={data.isPreview}
    />
  );
}
