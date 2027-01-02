import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_SESSIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  type PublicCampSettings,
} from "@/lib/supabase";
import { isCertificateEligible } from "@/lib/gamification";
import {
  getStudentCampPhase,
  resolveSimulatedNow,
  type SimulatedPhaseParam,
  type StudentPhaseState,
  type StudentSessionScheduleItem,
} from "./phase";

export interface StudentAnnouncementItem {
  id: string;
  title: string;
  message: string;
  actionLabel: string | null;
  actionHref: string | null;
}

export interface StudentMissionDay {
  dayNumber: number;
  date: string;
  week: 1 | 2;
  subjectTitle: string;
  accentColor: string;
  iconName: string;
  status: "completed" | "today" | "upcoming";
  attended: boolean;
}

export interface StudentHomeworkItem {
  assignmentId: number;
  dayNumber: number;
  subjectTitle: string;
  subjectSlug: string;
  accentColor: string;
  iconName: string;
  title: string;
  instructionsPreview: string;
  dueAt: string | null;
  status: "not_started" | "draft" | "submitted" | "reviewed";
  score: number | null;
  feedback: string | null;
  teacherName: string;
}

export interface StudentBadgeItem {
  badgeKey: string;
  dayNumber: number;
  label: string;
  accentColor: string;
  iconName: string;
  earned: boolean;
  earnedDate: string | null;
  unlockHint: string;
}

export interface StudentRecordingItem {
  sessionId: number;
  dayNumber: number;
  date: string;
  week: 1 | 2;
  subjectTitle: string;
  accentColor: string;
  iconName: string;
  imageUrl: string | null;
  teacherName: string;
  startsAt: string;
  endsAt: string;
  recordingLink: string | null;
}

export interface StudentDashboardData {
  isPreview: boolean;
  simulatedPhaseParam: SimulatedPhaseParam | null;
  nowIso: string;
  studentFirstName: string;
  divisionName: string;
  campSettings: PublicCampSettings;
  announcements: StudentAnnouncementItem[];
  phaseState: StudentPhaseState;
  missions: StudentMissionDay[];
  attendedCount: number;
  totalSessions: number;
  certificateEligible: boolean;
  homework: StudentHomeworkItem[];
  badges: StudentBadgeItem[];
  totalXp: number;
  recordings: StudentRecordingItem[];
  classroomLink: string | null;
  classroomCode: string | null;
}

/**
 * Fictional preview snapshot for `/student/*` when Supabase env vars are not
 * configured yet. Uses safe `#preview-*` placeholder links (zero real Meet
 * URLs or real student PII).
 *
 * Simplified Google Classroom-first model: homework, quizzes, materials, and
 * recordings live on Google Classroom; the website tracks Attendance,
 * Certificate of Completion, and Classroom/Meet links.
 */
export function getPreviewStudentDashboardData(
  simulateParam?: string | null
): StudentDashboardData {
  const { now, appliedParam } = resolveSimulatedNow(simulateParam, true);
  const teacherById = new Map(FALLBACK_TEACHERS.map((t) => [t.id, t.name]));
  const subjectById = new Map(FALLBACK_SUBJECTS.map((s) => [s.id, s]));

  // Upper Elementary (division_id = 2, 11:00 AM–12:00 PM ET)
  const upperSessions = FALLBACK_SESSIONS.filter((s) => s.division_id === 2);

  const schedule: StudentSessionScheduleItem[] = upperSessions.map(
    (session) => {
      const subject = subjectById.get(session.subject_id);
      const dayNumber = subject?.day_number ?? 1;
      return {
        id: session.id,
        subjectId: session.subject_id,
        dayNumber,
        date: subject?.date ?? "2027-07-12",
        week: subject?.week ?? 1,
        subjectTitle: subject?.title ?? "Science Mission",
        subjectSlug: subject?.slug ?? "science",
        accentColor: subject?.accent_color ?? "#38D6F5",
        iconName: subject?.icon_name ?? "Atom",
        imageUrl: subject?.image_url ?? null,
        teacherName:
          (subject?.teacher_id ? teacherById.get(subject.teacher_id) : null) ??
          "Ingenium Instructor",
        startsAt: session.starts_at,
        endsAt: session.ends_at,
        agenda: session.agenda,
        meetLink: "#preview-meet",
        classroomLink: "#preview-classroom",
        recordingLink: null,
      };
    }
  );

  const phaseState = getStudentCampPhase(
    schedule,
    FALLBACK_CAMP_SETTINGS.campStartDate,
    FALLBACK_CAMP_SETTINGS.campEndDate,
    now
  );

  const completedSet = new Set(phaseState.completedDays);
  const missions: StudentMissionDay[] = FALLBACK_SUBJECTS.map((subject) => {
    const attended = completedSet.has(subject.day_number);
    let status: StudentMissionDay["status"] = "upcoming";
    if (attended) {
      status = "completed";
    } else if (phaseState.currentDayNumber === subject.day_number) {
      status = "today";
    }
    return {
      dayNumber: subject.day_number,
      date: subject.date,
      week: subject.week,
      subjectTitle: subject.title,
      accentColor: subject.accent_color,
      iconName: subject.icon_name,
      status,
      attended,
    };
  });

  const badges: StudentBadgeItem[] = FALLBACK_SUBJECTS.map((subject) => {
    const earned = completedSet.has(subject.day_number);
    return {
      badgeKey: `subject-${subject.slug}`,
      dayNumber: subject.day_number,
      label: subject.title,
      accentColor: subject.accent_color,
      iconName: subject.icon_name,
      earned,
      earnedDate: earned ? `Jul ${11 + subject.day_number}` : null,
      unlockHint: `Attend Day ${subject.day_number}`,
    };
  });

  const attendedCount = missions.filter((m) => m.attended).length;
  const totalSessions = missions.length || 10;
  const certificateEligible = isCertificateEligible(
    attendedCount,
    FALLBACK_CAMP_SETTINGS.certificateMinAttendance
  );

  const announcements: StudentAnnouncementItem[] = [
    {
      id: "33333333-1111-4111-8111-000000000001",
      title: "Everything Is on Google Classroom!",
      message:
        "All homework, quizzes, class materials, and recordings are on Google Classroom. Check your attendance and download your certificate right here!",
      actionLabel: "View Certificate",
      actionHref: "/student/badges",
    },
  ];

  return {
    isPreview: true,
    simulatedPhaseParam: appliedParam,
    nowIso: now.toISOString(),
    studentFirstName: "Maya",
    divisionName: "Upper Elementary",
    campSettings: { ...FALLBACK_CAMP_SETTINGS },
    announcements,
    phaseState,
    missions,
    attendedCount,
    totalSessions,
    certificateEligible,
    homework: [],
    badges,
    totalXp: 0,
    recordings: [],
    classroomLink: "#preview-classroom",
    classroomCode: "ING-UPP-27",
  };
}
