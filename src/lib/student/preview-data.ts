import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_SESSIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  type PublicCampSettings,
} from "@/lib/supabase";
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
      const isPast = Date.parse(session.ends_at) <= now.getTime();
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
        recordingLink: isPast ? `#preview-recording-day-${dayNumber}` : null,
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
    let status: StudentMissionDay["status"] = "upcoming";
    if (completedSet.has(subject.day_number)) {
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
      unlockHint: `Attend Day ${subject.day_number} to unlock`,
    };
  });

  const homework: StudentHomeworkItem[] = [
    {
      assignmentId: 101,
      dayNumber: 1,
      subjectTitle: "Biology",
      subjectSlug: "biology",
      accentColor: "#34D399",
      iconName: "Dna",
      title: "Cell Blueprint Explorer",
      instructionsPreview:
        "Match each organelle to its mission inside the cell and draw or describe your favorite cell superpower!",
      dueAt: "2027-07-13T15:00:00Z",
      status: completedSet.has(1) ? "reviewed" : "not_started",
      score: completedSet.has(1) ? 10 : null,
      feedback: completedSet.has(1)
        ? "Awesome work! Your explanation of how mitochondria power cells was super clear."
        : null,
      teacherName: "Maya Lin (Placeholder)",
    },
    {
      assignmentId: 102,
      dayNumber: 2,
      subjectTitle: "Chemistry",
      subjectSlug: "chemistry",
      accentColor: "#C084FC",
      iconName: "FlaskConical",
      title: "Everyday Molecules Lab Log",
      instructionsPreview:
        "Spot three everyday reactions in your home and take our 3-question mini quiz on atoms and bonds.",
      dueAt: "2027-07-14T15:00:00Z",
      status: completedSet.has(2) ? "submitted" : "not_started",
      score: null,
      feedback: null,
      teacherName: "Jordan Patel (Placeholder)",
    },
    {
      assignmentId: 103,
      dayNumber: 3,
      subjectTitle: "Physics",
      subjectSlug: "physics",
      accentColor: "#38D6F5",
      iconName: "Magnet",
      title: "Forces & Magnetism Challenge",
      instructionsPreview:
        "Predict how magnetic fields pull and push objects, then sketch your own futuristic maglev train!",
      dueAt: "2027-07-15T15:00:00Z",
      status: completedSet.has(3) ? "reviewed" : "not_started",
      score: completedSet.has(3) ? 9 : null,
      feedback: completedSet.has(3)
        ? "Loved your creative maglev design!"
        : null,
      teacherName: "Alex Rivera (Placeholder)",
    },
    {
      assignmentId: 104,
      dayNumber: 4,
      subjectTitle: "Earth Science",
      subjectSlug: "earth-science",
      accentColor: "#F59E0B",
      iconName: "Mountain",
      title: "Plate Tectonics Field Notes",
      instructionsPreview:
        "Explore how Earth's crust moves to build towering mountains and glowing crystal geodes.",
      dueAt: "2027-07-16T15:00:00Z",
      status: completedSet.has(4) ? "submitted" : "not_started",
      score: null,
      feedback: null,
      teacherName: "Samira Brooks (Placeholder)",
    },
    {
      assignmentId: 105,
      dayNumber: 5,
      subjectTitle: "Astronomy",
      subjectSlug: "astronomy",
      accentColor: "#818CF8",
      iconName: "Telescope",
      title: "Exoplanet Hunter Briefing",
      instructionsPreview:
        "Discover how space telescopes spot distant planets orbiting stars light-years away.",
      dueAt: "2027-07-17T15:00:00Z",
      status: completedSet.has(5) ? "reviewed" : "not_started",
      score: completedSet.has(5) ? 10 : null,
      feedback: completedSet.has(5) ? "Stellar star-charting, Explorer!" : null,
      teacherName: "Samira Brooks (Placeholder)",
    },
  ];

  const recordings: StudentRecordingItem[] = schedule
    .filter((s) => completedSet.has(s.dayNumber))
    .map((s) => ({
      sessionId: s.id,
      dayNumber: s.dayNumber,
      date: s.date,
      week: s.week,
      subjectTitle: s.subjectTitle,
      accentColor: s.accentColor,
      iconName: s.iconName,
      imageUrl: s.imageUrl,
      teacherName: s.teacherName,
      startsAt: s.startsAt,
      endsAt: s.endsAt,
      recordingLink: s.recordingLink,
    }));

  const earnedBadgesCount = badges.filter((b) => b.earned).length;
  const submittedCount = homework.filter(
    (h) => h.status === "submitted" || h.status === "reviewed"
  ).length;

  const totalXp =
    phaseState.phase === "before_camp"
      ? 50
      : earnedBadgesCount * FALLBACK_CAMP_SETTINGS.xpRules.subject_badge +
        phaseState.completedDays.length *
          FALLBACK_CAMP_SETTINGS.xpRules.attendance +
        submittedCount * FALLBACK_CAMP_SETTINGS.xpRules.homework_submit;

  const announcements: StudentAnnouncementItem[] = [
    {
      id: "33333333-1111-4111-8111-000000000001",
      title: "Mission Control Tip",
      message:
        "Click the big gold JOIN CLASS button when your session starts! Missed a day? Catch up anytime in Recordings.",
      actionLabel: "View Recordings",
      actionHref: "/student/recordings",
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
    homework,
    badges,
    totalXp,
    recordings,
    classroomLink: "#preview-classroom",
    classroomCode: "ING-UPP-27",
  };
}
