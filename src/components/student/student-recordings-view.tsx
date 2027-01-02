"use client";

import type { StudentDashboardData } from "@/lib/student";
import { MovedToClassroomCard } from "./moved-to-classroom-card";

export interface StudentRecordingsViewProps {
  data: StudentDashboardData;
}

/**
 * Legacy `/student/recordings` route kept alive as a friendly redirect card
 * directing students to Google Classroom where class recordings are posted.
 */
export function StudentRecordingsView({ data }: StudentRecordingsViewProps) {
  return (
    <MovedToClassroomCard
      eyebrow={`${data.divisionName} · Recordings`}
      title="Recordings Are on Google Classroom!"
      description="Missed a class? Watch all recorded lessons, slides, and class materials right inside your division's Google Classroom."
      classroomLink={data.classroomLink}
      classroomCode={data.classroomCode}
      isPreview={data.isPreview}
    />
  );
}
