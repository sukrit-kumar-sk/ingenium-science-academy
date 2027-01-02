import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_SUBJECTS,
  type PublicCampSettings,
} from "@/lib/supabase";
import { isCertificateEligible } from "@/lib/gamification";
import type { RegistrationStatus } from "@/types";

export interface ParentAnnouncementItem {
  id: string;
  title: string;
  message: string;
  actionLabel: string | null;
  actionHref: string | null;
  divisionId: number | null;
}

export interface ParentChildHomeworkItem {
  assignmentId: number;
  dayNumber: number;
  subjectTitle: string;
  accentColor: string;
  title: string;
  status: "not_started" | "draft" | "submitted" | "reviewed";
  score: number | null;
  feedback: string | null;
  dueAt: string | null;
}

export interface ParentChildBadgeItem {
  badgeKey: string;
  dayNumber: number;
  label: string;
  accentColor: string;
  iconName: string;
  earned: boolean;
  earnedAt: string | null;
  unlockHint: string;
}

export interface ParentChildAttendanceDay {
  dayNumber: number;
  date: string;
  subjectTitle: string;
  accentColor: string;
  attended: boolean;
}

export interface ParentChildOverview {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  grade: number;
  birthDate: string;
  school: string | null;
  interests: string | null;
  googleEmail: string | null;
  divisionId: number;
  divisionName: string;
  recommendedGrades: string;
  status: RegistrationStatus;
  photoConsent: boolean;
  emergencyContactName: string;
  emergencyContactPhone: string;
  classroomCode: string | null;
  classroomLink: string | null;
  attendanceCount: number;
  totalSessions: number;
  attendanceDays: ParentChildAttendanceDay[];
  homeworkSubmittedCount: number;
  totalAssignments: number;
  totalXp: number;
  homework: ParentChildHomeworkItem[];
  badges: ParentChildBadgeItem[];
  certificateUnlocked: boolean;
}

export interface ParentDashboardData {
  isPreview: boolean;
  parentName: string;
  parentEmail: string;
  campSettings: PublicCampSettings;
  announcements: ParentAnnouncementItem[];
  children: ParentChildOverview[];
  feedbackSubmitted: boolean;
  isCampFinished: boolean;
}

/**
 * Fictional preview snapshot for `/parent` when Supabase env vars are not
 * configured yet. Uses `@example.invalid` placeholders and `#preview-*`
 * links (zero real PII or live Google Classroom URLs).
 */
export function getPreviewParentDashboardData(): ParentDashboardData {
  const mayaDays: ParentChildAttendanceDay[] = FALLBACK_SUBJECTS.map((sub) => ({
    dayNumber: sub.day_number,
    date: sub.date,
    subjectTitle: sub.title,
    accentColor: sub.accent_color,
    attended: sub.day_number <= 8,
  }));

  const leoDays: ParentChildAttendanceDay[] = FALLBACK_SUBJECTS.map((sub) => ({
    dayNumber: sub.day_number,
    date: sub.date,
    subjectTitle: sub.title,
    accentColor: sub.accent_color,
    attended: false,
  }));

  const mayaAttendedCount = mayaDays.filter((d) => d.attended).length;

  const children: ParentChildOverview[] = [
    {
      id: "22222222-1111-4111-8111-000000000010",
      firstName: "Maya",
      lastName: "Starlight",
      username: "maya_explorer",
      grade: 4,
      birthDate: "2017-05-14",
      school: "Oakridge Science Magnet (Sample)",
      interests: "Astronomy, chemistry crystals, and ocean animals",
      googleEmail: "maya.starlight@example.invalid",
      divisionId: 2,
      divisionName: "Upper Elementary",
      recommendedGrades: "Grades 3–5",
      status: "approved",
      photoConsent: true,
      emergencyContactName: "Marcus Starlight (Sample)",
      emergencyContactPhone: "(555) 010-2002",
      classroomCode: "ING-UPP-27",
      classroomLink: "#preview-classroom",
      attendanceCount: mayaAttendedCount,
      totalSessions: mayaDays.length,
      attendanceDays: mayaDays,
      homeworkSubmittedCount: 0,
      totalAssignments: 0,
      totalXp: 0,
      homework: [],
      badges: [],
      certificateUnlocked: isCertificateEligible(
        mayaAttendedCount,
        FALLBACK_CAMP_SETTINGS.certificateMinAttendance
      ),
    },
    {
      id: "22222222-1111-4111-8111-000000000011",
      firstName: "Leo",
      lastName: "Starlight",
      username: "astro_leo",
      grade: 1,
      birthDate: "2019-08-14",
      school: "Maple Grove Elementary (Sample)",
      interests: "Rockets, dinosaurs, and glowing bugs",
      googleEmail: null,
      divisionId: 1,
      divisionName: "Lower Elementary",
      recommendedGrades: "Grades K–2",
      status: "pending",
      photoConsent: false,
      emergencyContactName: "Marcus Starlight (Sample)",
      emergencyContactPhone: "(555) 010-2002",
      classroomCode: null,
      classroomLink: null,
      attendanceCount: 0,
      totalSessions: leoDays.length,
      attendanceDays: leoDays,
      homeworkSubmittedCount: 0,
      totalAssignments: 0,
      totalXp: 0,
      homework: [],
      badges: [],
      certificateUnlocked: false,
    },
  ];

  const announcements: ParentAnnouncementItem[] = [
    {
      id: "33333333-1111-4111-8111-000000000001",
      title: "Welcome to Ingenium Science Academy 2027!",
      message:
        "All homework, quizzes, materials, and class recordings are on Google Classroom. Use this portal to track attendance, download certificates, and access approved Classroom links.",
      actionLabel: "View Curriculum",
      actionHref: "/curriculum",
      divisionId: null,
    },
  ];

  return {
    isPreview: true,
    parentName: "Elena Starlight (Sample)",
    parentEmail: "parent.starlight@example.invalid",
    campSettings: { ...FALLBACK_CAMP_SETTINGS },
    announcements,
    children,
    feedbackSubmitted: false,
    isCampFinished: false,
  };
}
