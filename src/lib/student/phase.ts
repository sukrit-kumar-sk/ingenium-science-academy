export type StudentCampPhase =
  "before_camp" | "live_now" | "between_sessions" | "weekend" | "after_camp";

export type SimulatedPhaseParam =
  "before" | "live" | "between" | "weekend" | "after";

export interface StudentSessionScheduleItem {
  id: number;
  subjectId: number;
  dayNumber: number;
  date: string;
  week: 1 | 2;
  subjectTitle: string;
  subjectSlug: string;
  accentColor: string;
  iconName: string;
  imageUrl: string | null;
  teacherName: string;
  startsAt: string;
  endsAt: string;
  agenda: string | null;
  meetLink: string | null;
  classroomLink: string | null;
  recordingLink: string | null;
}

export interface StudentPhaseState {
  phase: StudentCampPhase;
  activeSession: StudentSessionScheduleItem | null;
  nextSession: StudentSessionScheduleItem | null;
  completedDays: number[];
  currentDayNumber: number | null;
  countdownTargetIso: string | null;
}

const SIMULATED_PRESET_TIMESTAMPS: Record<SimulatedPhaseParam, string> = {
  before: "2027-07-08T14:00:00-04:00",
  live: "2027-07-14T11:20:00-04:00",
  between: "2027-07-14T10:30:00-04:00",
  weekend: "2027-07-18T14:00:00-04:00",
  after: "2027-07-24T12:00:00-04:00",
};

function isSimulatedPreset(value: string): value is SimulatedPhaseParam {
  return (
    value === "before" ||
    value === "live" ||
    value === "between" ||
    value === "weekend" ||
    value === "after"
  );
}

/**
 * Resolves the effective clock timestamp for the Student Dashboard.
 * Time-travel simulation (`?simulate=before|live|between|weekend|after` or ISO)
 * is strictly enabled ONLY in preview mode or non-production environments;
 * in live production it always returns real `new Date()` (TASKS.md J10).
 */
export function resolveSimulatedNow(
  simulateParam: string | null | undefined,
  isPreview: boolean
): { now: Date; appliedParam: SimulatedPhaseParam | null } {
  const allowSimulation = isPreview || process.env.NODE_ENV !== "production";

  if (!allowSimulation) {
    return { now: new Date(), appliedParam: null };
  }

  const normalized = simulateParam?.trim().toLowerCase() ?? "";

  if (normalized && isSimulatedPreset(normalized)) {
    return {
      now: new Date(SIMULATED_PRESET_TIMESTAMPS[normalized]),
      appliedParam: normalized,
    };
  }

  if (simulateParam && !Number.isNaN(Date.parse(simulateParam))) {
    return {
      now: new Date(simulateParam),
      appliedParam: null,
    };
  }

  // In preview mode without an explicit query param, default to `live`
  // so reviewers immediately see the flagship LIVE NOW + Join Class card.
  if (isPreview) {
    return {
      now: new Date(SIMULATED_PRESET_TIMESTAMPS.live),
      appliedParam: "live",
    };
  }

  return { now: new Date(), appliedParam: null };
}

/**
 * Pure state machine computing the student's current camp phase from
 * division sessions, camp dates, and the current timestamp.
 */
export function getStudentCampPhase(
  sessions: readonly StudentSessionScheduleItem[],
  campStartDate: string,
  campEndDate: string,
  now: Date
): StudentPhaseState {
  const sorted = [...sessions].sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)
  );
  const nowMs = now.getTime();

  const completedDays = sorted
    .filter((s) => Date.parse(s.endsAt) <= nowMs)
    .map((s) => s.dayNumber);

  if (sorted.length === 0) {
    const startMs = Date.parse(`${campStartDate}T09:30:00-04:00`);
    const endMs = Date.parse(`${campEndDate}T23:59:59-04:00`);
    if (nowMs < startMs) {
      return {
        phase: "before_camp",
        activeSession: null,
        nextSession: null,
        completedDays: [],
        currentDayNumber: null,
        countdownTargetIso: `${campStartDate}T09:30:00-04:00`,
      };
    }
    if (nowMs > endMs) {
      return {
        phase: "after_camp",
        activeSession: null,
        nextSession: null,
        completedDays: [],
        currentDayNumber: null,
        countdownTargetIso: null,
      };
    }
    return {
      phase: "between_sessions",
      activeSession: null,
      nextSession: null,
      completedDays: [],
      currentDayNumber: null,
      countdownTargetIso: null,
    };
  }

  const firstSession = sorted[0];
  const lastSession = sorted[sorted.length - 1];

  // 1. Live session active right now
  const activeSession =
    sorted.find((s) => {
      const startMs = Date.parse(s.startsAt);
      const endMs = Date.parse(s.endsAt);
      return nowMs >= startMs && nowMs <= endMs;
    }) ?? null;

  if (activeSession) {
    return {
      phase: "live_now",
      activeSession,
      nextSession: activeSession,
      completedDays,
      currentDayNumber: activeSession.dayNumber,
      countdownTargetIso: activeSession.endsAt,
    };
  }

  // 2. Before camp starts (prior to Day 1 calendar morning in ET)
  const firstMorningMs = Date.parse(`${campStartDate}T00:00:00-04:00`);
  if (nowMs < firstMorningMs) {
    return {
      phase: "before_camp",
      activeSession: null,
      nextSession: firstSession,
      completedDays: [],
      currentDayNumber: null,
      countdownTargetIso: firstSession.startsAt,
    };
  }

  // 3. After final session ends
  if (nowMs > Date.parse(lastSession.endsAt)) {
    return {
      phase: "after_camp",
      activeSession: null,
      nextSession: null,
      completedDays,
      currentDayNumber: lastSession.dayNumber,
      countdownTargetIso: null,
    };
  }

  const nextSession =
    sorted.find((s) => Date.parse(s.endsAt) > nowMs) ?? lastSession;

  // 4. Weekend recharge between Week 1 (Day 5) and Week 2 (Day 6)
  const week1EndSession = sorted.find((s) => s.dayNumber === 5);
  const week2StartSession = sorted.find((s) => s.dayNumber === 6);
  if (week1EndSession && week2StartSession) {
    const w1EndMs = Date.parse(week1EndSession.endsAt);
    const w2MorningMs = Date.parse(`${week2StartSession.date}T00:00:00-04:00`);
    if (nowMs > w1EndMs && nowMs < w2MorningMs) {
      return {
        phase: "weekend",
        activeSession: null,
        nextSession: week2StartSession,
        completedDays,
        currentDayNumber: week1EndSession.dayNumber,
        countdownTargetIso: week2StartSession.startsAt,
      };
    }
  }

  // 5. Between sessions on a camp weekday
  return {
    phase: "between_sessions",
    activeSession: null,
    nextSession,
    completedDays,
    currentDayNumber: nextSession.dayNumber,
    countdownTargetIso: nextSession.startsAt,
  };
}
