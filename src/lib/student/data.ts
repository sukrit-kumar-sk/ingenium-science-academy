import { redirect } from "next/navigation";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { getCurrentUserContext } from "@/lib/auth/session";
import {
  FALLBACK_CAMP_SETTINGS,
  getPublicCampSettings,
  getPublicDivisions,
  getPublicSubjects,
  getPublicTeachers,
} from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getStudentCampPhase,
  resolveSimulatedNow,
  type StudentSessionScheduleItem,
} from "./phase";
import {
  getPreviewStudentDashboardData,
  type StudentAnnouncementItem,
  type StudentBadgeItem,
  type StudentDashboardData,
  type StudentHomeworkItem,
  type StudentMissionDay,
  type StudentRecordingItem,
} from "./preview-data";

/**
 * Server-only loader for all `/student/*` routes.
 * - In unconfigured preview mode: returns fictional preview data (`isPreview: true`)
 *   with safe `#preview-*` placeholders and interactive `?simulate=...` states.
 * - In live Supabase mode: verifies `role === 'student'` AND `status === 'approved'`
 *   via `auth.getUser()`, and fetches Meet/Classroom/recording links **ONLY** via
 *   `get_approved_student_sessions()` RPC (NEVER queries `sessions` directly!).
 */
export async function getStudentDashboardData(
  simulateParam?: string | null
): Promise<StudentDashboardData> {
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    return getPreviewStudentDashboardData(simulateParam);
  }

  if (!ctx.user) {
    redirect("/login?next=/student");
  }

  if (ctx.role !== "student") {
    redirect(getDashboardPathForRole(ctx.role, ctx.isApprovedStudent));
  }

  if (!ctx.isApprovedStudent || !ctx.student) {
    redirect("/pending-approval");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewStudentDashboardData(simulateParam);
  }

  const student = ctx.student;
  const settings = await getPublicCampSettings();
  const campYear = settings.campYear ?? FALLBACK_CAMP_SETTINGS.campYear;
  const { now, appliedParam } = resolveSimulatedNow(simulateParam, false);

  const [
    divisions,
    subjects,
    teachers,
    approvedSessionsRes,
    assignmentsRes,
    submissionsRes,
    attendanceRes,
    badgesRes,
    announcementsRes,
  ] = await Promise.all([
    getPublicDivisions(campYear),
    getPublicSubjects(campYear),
    getPublicTeachers(campYear),
    // Protected links ONLY come from this approved-student SECURITY DEFINER RPC
    supabase.rpc("get_approved_student_sessions"),
    supabase
      .from("assignments")
      .select("id, subject_id, title, instructions, due_at")
      .eq("camp_year", campYear)
      .eq("division_id", student.division_id)
      .eq("is_published", true),
    supabase
      .from("submissions")
      .select("assignment_id, status, score, feedback")
      .eq("student_id", student.id),
    supabase
      .from("attendance")
      .select("session_id, present")
      .eq("student_id", student.id),
    supabase
      .from("badges_earned")
      .select("badge_key, subject_id, xp_awarded, earned_at")
      .eq("student_id", student.id),
    supabase
      .from("announcements")
      .select("id, title, message, action_label, action_href")
      .eq("camp_year", campYear)
      .eq("active", true)
      .order("created_at", { ascending: false }),
  ]);

  const division = divisions.find((d) => d.id === student.division_id);
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const teacherById = new Map(teachers.map((t) => [t.id, t.name]));

  const approvedSessions = approvedSessionsRes.data ?? [];
  const firstSession = approvedSessions[0];

  const schedule: StudentSessionScheduleItem[] = approvedSessions.map((row) => {
    const subject = subjectById.get(row.subject_id);
    return {
      id: row.id,
      subjectId: row.subject_id,
      dayNumber: subject?.day_number ?? 1,
      date: subject?.date ?? settings.campStartDate,
      week: subject?.week ?? 1,
      subjectTitle: subject?.title ?? "Science Mission",
      subjectSlug: subject?.slug ?? "science",
      accentColor: subject?.accent_color ?? "#38D6F5",
      iconName: subject?.icon_name ?? "Atom",
      imageUrl: subject?.image_url ?? null,
      teacherName:
        (subject?.teacher_id ? teacherById.get(subject.teacher_id) : null) ??
        "Ingenium Instructor",
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      agenda: row.agenda,
      meetLink: row.meet_link,
      classroomLink: row.classroom_link ?? row.division_classroom_link,
      recordingLink: row.recording_link,
    };
  });

  const phaseState = getStudentCampPhase(
    schedule,
    settings.campStartDate,
    settings.campEndDate,
    now
  );

  const completedSet = new Set(phaseState.completedDays);

  const missions: StudentMissionDay[] = subjects.map((subject) => {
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

  const earnedBySubjectId = new Map(
    (badgesRes.data ?? [])
      .filter((b) => b.subject_id !== null)
      .map((b) => [b.subject_id as number, b])
  );

  const badges: StudentBadgeItem[] = subjects.map((subject) => {
    const earned = earnedBySubjectId.get(subject.id);
    return {
      badgeKey: earned?.badge_key ?? `subject-${subject.slug}`,
      dayNumber: subject.day_number,
      label: subject.title,
      accentColor: subject.accent_color,
      iconName: subject.icon_name,
      earned: Boolean(earned),
      earnedDate: earned?.earned_at ?? null,
      unlockHint: `Attend Day ${subject.day_number} to unlock`,
    };
  });

  const submissionByAssignmentId = new Map(
    (submissionsRes.data ?? []).map((sub) => [sub.assignment_id, sub])
  );

  const homework: StudentHomeworkItem[] = (assignmentsRes.data ?? [])
    .map((assignment) => {
      const subject = subjectById.get(assignment.subject_id);
      const submission = submissionByAssignmentId.get(assignment.id);
      const trimmedInstructions =
        assignment.instructions.length > 160
          ? `${assignment.instructions.slice(0, 157)}...`
          : assignment.instructions;

      return {
        assignmentId: assignment.id,
        dayNumber: subject?.day_number ?? 1,
        subjectTitle: subject?.title ?? "Science Mission",
        subjectSlug: subject?.slug ?? "science",
        accentColor: subject?.accent_color ?? "#38D6F5",
        iconName: subject?.icon_name ?? "Atom",
        title: assignment.title,
        instructionsPreview: trimmedInstructions,
        dueAt: assignment.due_at,
        status: submission?.status ?? ("not_started" as const),
        score: submission?.score ?? null,
        feedback: submission?.feedback ?? null,
        teacherName:
          (subject?.teacher_id ? teacherById.get(subject.teacher_id) : null) ??
          "Ingenium Instructor",
      };
    })
    .sort((a, b) => a.dayNumber - b.dayNumber);

  const recordings: StudentRecordingItem[] = schedule
    .filter((s) => Boolean(s.recordingLink) || completedSet.has(s.dayNumber))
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

  const attendedCount = (attendanceRes.data ?? []).filter(
    (a) => a.present
  ).length;
  const submittedCount = homework.filter(
    (h) => h.status === "submitted" || h.status === "reviewed"
  ).length;
  const badgeXp = (badgesRes.data ?? []).reduce(
    (sum, b) => sum + b.xp_awarded,
    0
  );
  const totalXp =
    badgeXp +
    attendedCount * settings.xpRules.attendance +
    submittedCount * settings.xpRules.homework_submit;

  const announcements: StudentAnnouncementItem[] = (
    announcementsRes.data ?? []
  ).map((a) => ({
    id: a.id,
    title: a.title,
    message: a.message,
    actionLabel: a.action_label,
    actionHref: a.action_href,
  }));

  return {
    isPreview: false,
    simulatedPhaseParam: appliedParam,
    nowIso: now.toISOString(),
    studentFirstName: student.first_name,
    divisionName: division?.name ?? "Explorer Division",
    campSettings: settings,
    announcements,
    phaseState,
    missions,
    homework,
    badges,
    totalXp,
    recordings,
    classroomLink: firstSession?.division_classroom_link ?? null,
    classroomCode: firstSession?.division_classroom_code ?? null,
  };
}
