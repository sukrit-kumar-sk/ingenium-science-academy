import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_SUBJECTS,
  type PublicCampSettings,
} from "@/lib/supabase";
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
  const mayaBadges: ParentChildBadgeItem[] = FALLBACK_SUBJECTS.map((sub) => {
    const earned = sub.day_number <= 3;
    return {
      badgeKey: `subject-${sub.slug}`,
      dayNumber: sub.day_number,
      label: sub.title,
      accentColor: sub.accent_color,
      iconName: sub.icon_name,
      earned,
      earnedAt: earned ? `Jul ${11 + sub.day_number}` : null,
      unlockHint: `Attend Day ${sub.day_number} to unlock`,
    };
  });

  const leoBadges: ParentChildBadgeItem[] = FALLBACK_SUBJECTS.map((sub) => ({
    badgeKey: `subject-${sub.slug}`,
    dayNumber: sub.day_number,
    label: sub.title,
    accentColor: sub.accent_color,
    iconName: sub.icon_name,
    earned: false,
    earnedAt: null,
    unlockHint: `Attend Day ${sub.day_number} to unlock`,
  }));

  const mayaHomework: ParentChildHomeworkItem[] = [
    {
      assignmentId: 101,
      dayNumber: 1,
      subjectTitle: "Biology",
      accentColor: "#34D399",
      title: "Cell Blueprint Explorer",
      status: "reviewed",
      score: 10,
      feedback: "Wonderful explanation of how mitochondria power living cells!",
      dueAt: "2027-07-13T15:00:00Z",
    },
    {
      assignmentId: 102,
      dayNumber: 2,
      subjectTitle: "Chemistry",
      accentColor: "#C084FC",
      title: "Everyday Molecules Lab Log",
      status: "reviewed",
      score: 9,
      feedback: "Great curiosity about kitchen crystal formations!",
      dueAt: "2027-07-14T15:00:00Z",
    },
    {
      assignmentId: 103,
      dayNumber: 3,
      subjectTitle: "Physics",
      accentColor: "#38D6F5",
      title: "Forces & Magnetism Challenge",
      status: "submitted",
      score: null,
      feedback: null,
      dueAt: "2027-07-15T15:00:00Z",
    },
    {
      assignmentId: 104,
      dayNumber: 4,
      subjectTitle: "Earth Science",
      accentColor: "#F59E0B",
      title: "Plate Tectonics Field Notes",
      status: "not_started",
      score: null,
      feedback: null,
      dueAt: "2027-07-16T15:00:00Z",
    },
  ];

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
      attendanceCount: 5,
      totalSessions: 10,
      homeworkSubmittedCount: 3,
      totalAssignments: 10,
      totalXp: 340,
      homework: mayaHomework,
      badges: mayaBadges,
      certificateUnlocked: false,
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
      totalSessions: 10,
      homeworkSubmittedCount: 0,
      totalAssignments: 10,
      totalXp: 0,
      homework: [],
      badges: leoBadges,
      certificateUnlocked: false,
    },
  ];

  const announcements: ParentAnnouncementItem[] = [
    {
      id: "33333333-1111-4111-8111-000000000001",
      title: "Welcome to Ingenium Science Academy 2027!",
      message:
        "Approved campers can join their division Google Classroom using the code in the Camp Info card. No hands-on supplies required!",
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
