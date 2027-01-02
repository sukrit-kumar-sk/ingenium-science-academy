import { redirect } from "next/navigation";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { getCurrentUserContext } from "@/lib/auth/session";
import { isCertificateEligible } from "@/lib/gamification";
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
  type StudentMissionDay,
} from "./preview-data";

/**
 * Server-only loader for all `/student/*` routes.
 * - In unconfigured preview mode: returns fictional preview data (`isPreview: true`)
 *   with safe `#preview-*` placeholders and interactive `?simulate=...` states.
 * - In live Supabase mode: verifies `role === 'student'` AND `status === 'approved'`
 *   via `auth.getUser()`, and fetches Meet/Classroom links **ONLY** via
 *   `get_approved_student_sessions()` RPC (NEVER queries `sessions` directly!).
 *
 * Simplified Google Classroom-first model:
 * All homework, assignments, quizzes, materials, and recordings live on
 * Google Classroom. The website tracks Attendance, Certificate eligibility,
 * and direct Google Classroom / Meet links.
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
    attendanceRes,
    announcementsRes,
  ] = await Promise.all([
    getPublicDivisions(campYear),
    getPublicSubjects(campYear),
    getPublicTeachers(campYear),
    // Protected links ONLY come from this approved-student SECURITY DEFINER RPC
    supabase.rpc("get_approved_student_sessions"),
    supabase
      .from("attendance")
      .select("session_id, present")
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

  const presentSessionIds = new Set(
    (attendanceRes.data ?? [])
      .filter((row) => row.present)
      .map((row) => row.session_id)
  );
  const attendedSubjectIds = new Set<number>();
  for (const session of schedule) {
    if (presentSessionIds.has(session.id)) {
      attendedSubjectIds.add(session.subjectId);
    }
  }

  const phaseState = getStudentCampPhase(
    schedule,
    settings.campStartDate,
    settings.campEndDate,
    now
  );

  const completedSet = new Set(phaseState.completedDays);

  const missions: StudentMissionDay[] = subjects.map((subject) => {
    const attended = attendedSubjectIds.has(subject.id);
    let status: StudentMissionDay["status"] = "upcoming";
    if (attended || completedSet.has(subject.day_number)) {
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

  const badges: StudentBadgeItem[] = subjects.map((subject) => {
    const attended = attendedSubjectIds.has(subject.id);
    return {
      badgeKey: `subject-${subject.slug}`,
      dayNumber: subject.day_number,
      label: subject.title,
      accentColor: subject.accent_color,
      iconName: subject.icon_name,
      earned: attended,
      earnedDate: null,
      unlockHint: `Attend Day ${subject.day_number}`,
    };
  });

  const attendedCount = presentSessionIds.size;
  const totalSessions = subjects.length || 10;
  const certificateEligible = isCertificateEligible(
    attendedCount,
    settings.certificateMinAttendance
  );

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
    attendedCount,
    totalSessions,
    certificateEligible,
    homework: [],
    badges,
    totalXp: 0,
    recordings: [],
    classroomLink: firstSession?.division_classroom_link ?? null,
    classroomCode: firstSession?.division_classroom_code ?? null,
  };
}
