import { redirect } from "next/navigation";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { getCurrentUserContext } from "@/lib/auth/session";
import {
  FALLBACK_CAMP_SETTINGS,
  getPublicCampSettings,
  getPublicDivisions,
  getPublicSubjects,
} from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getPreviewParentDashboardData,
  type ParentAnnouncementItem,
  type ParentChildBadgeItem,
  type ParentChildHomeworkItem,
  type ParentChildOverview,
  type ParentDashboardData,
} from "./preview-data";

/**
 * Server-only loader for `/parent`.
 * - In unconfigured preview mode: returns fictional `@example.invalid` sample
 *   data (`isPreview: true`).
 * - In live Supabase mode: verifies `role === 'parent'` via `auth.getUser()`,
 *   queries ONLY caller's own children (`parent_id = user.id`), and fetches
 *   Classroom codes/links ONLY via `get_parent_approved_child_links()` for
 *   `status === 'approved'` children (agents.md §4).
 */
export async function getParentDashboardData(): Promise<ParentDashboardData> {
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    return getPreviewParentDashboardData();
  }

  if (!ctx.user) {
    redirect("/login?next=/parent");
  }

  if (ctx.role !== "parent") {
    redirect(getDashboardPathForRole(ctx.role, ctx.isApprovedStudent));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewParentDashboardData();
  }

  const settings = await getPublicCampSettings();
  const campYear = settings.campYear ?? FALLBACK_CAMP_SETTINGS.campYear;

  const [divisions, subjects, studentsRes, announcementsRes, feedbackRes] =
    await Promise.all([
      getPublicDivisions(campYear),
      getPublicSubjects(campYear),
      supabase
        .from("students")
        .select("*")
        .eq("parent_id", ctx.user.id)
        .eq("camp_year", campYear)
        .order("created_at", { ascending: true }),
      supabase
        .from("announcements")
        .select("id, title, message, action_label, action_href, division_id")
        .eq("camp_year", campYear)
        .eq("active", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("feedback_responses")
        .select("id")
        .eq("camp_year", campYear)
        .eq("respondent_profile_id", ctx.user.id)
        .limit(1),
    ]);

  const rawStudents = studentsRes.data ?? [];
  const studentIds = rawStudents.map((s) => s.id);
  const divisionById = new Map(divisions.map((d) => [d.id, d]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  const [
    emergencyRes,
    attendanceRes,
    badgesRes,
    submissionsRes,
    assignmentsRes,
  ] =
    studentIds.length > 0
      ? await Promise.all([
          supabase
            .from("emergency_contacts")
            .select("student_id, name, phone")
            .in("student_id", studentIds),
          supabase
            .from("attendance")
            .select("student_id, present")
            .in("student_id", studentIds),
          supabase
            .from("badges_earned")
            .select("student_id, badge_key, subject_id, xp_awarded, earned_at")
            .in("student_id", studentIds),
          supabase
            .from("submissions")
            .select("student_id, assignment_id, status, score, feedback")
            .in("student_id", studentIds),
          supabase
            .from("assignments")
            .select("id, subject_id, division_id, title, due_at, is_published")
            .eq("camp_year", campYear)
            .eq("is_published", true),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }];

  const emergencyByStudentId = new Map(
    (emergencyRes.data ?? []).map((ec) => [ec.student_id, ec])
  );

  // Fetch protected Classroom codes/links ONLY for approved children via RPC
  const approvedLinksByStudentId = new Map<
    string,
    { code: string | null; link: string | null }
  >();

  const approvedStudents = rawStudents.filter((s) => s.status === "approved");
  await Promise.all(
    approvedStudents.map(async (student) => {
      const { data: linkRows } = await supabase.rpc(
        "get_parent_approved_child_links",
        { p_student_id: student.id }
      );
      const first = linkRows?.[0];
      if (first) {
        approvedLinksByStudentId.set(student.id, {
          code: first.division_classroom_code,
          link: first.division_classroom_link,
        });
      }
    })
  );

  const children: ParentChildOverview[] = rawStudents.map((s) => {
    const division = divisionById.get(s.division_id);
    const emergency = emergencyByStudentId.get(s.id);
    const approvedLinks =
      s.status === "approved"
        ? (approvedLinksByStudentId.get(s.id) ?? { code: null, link: null })
        : { code: null, link: null };

    const childAttendance = (attendanceRes.data ?? []).filter(
      (a) => a.student_id === s.id && a.present
    ).length;

    const childBadgesEarned = (badgesRes.data ?? []).filter(
      (b) => b.student_id === s.id
    );
    const earnedBySubjectId = new Map(
      childBadgesEarned
        .filter((b) => b.subject_id !== null)
        .map((b) => [b.subject_id as number, b])
    );

    const badges: ParentChildBadgeItem[] = subjects.map((sub) => {
      const earned = earnedBySubjectId.get(sub.id);
      return {
        badgeKey: earned?.badge_key ?? `subject-${sub.slug}`,
        dayNumber: sub.day_number,
        label: sub.title,
        accentColor: sub.accent_color,
        iconName: sub.icon_name,
        earned: Boolean(earned),
        earnedAt: earned?.earned_at ?? null,
        unlockHint: `Attend Day ${sub.day_number} to unlock`,
      };
    });

    const divisionAssignments = (assignmentsRes.data ?? []).filter(
      (a) => a.division_id === s.division_id
    );
    const submissionsByAssignment = new Map(
      (submissionsRes.data ?? [])
        .filter((sub) => sub.student_id === s.id)
        .map((sub) => [sub.assignment_id, sub])
    );

    const homework: ParentChildHomeworkItem[] = divisionAssignments
      .map((a) => {
        const sub = subjectById.get(a.subject_id);
        const submission = submissionsByAssignment.get(a.id);
        return {
          assignmentId: a.id,
          dayNumber: sub?.day_number ?? 1,
          subjectTitle: sub?.title ?? "Science Mission",
          accentColor: sub?.accent_color ?? "#38D6F5",
          title: a.title,
          status: submission?.status ?? ("not_started" as const),
          score: submission?.score ?? null,
          feedback: submission?.feedback ?? null,
          dueAt: a.due_at,
        };
      })
      .sort((a, b) => a.dayNumber - b.dayNumber);

    const homeworkSubmittedCount = homework.filter(
      (h) => h.status === "submitted" || h.status === "reviewed"
    ).length;

    const badgeXp = childBadgesEarned.reduce((sum, b) => sum + b.xp_awarded, 0);
    const totalXp =
      badgeXp +
      childAttendance * settings.xpRules.attendance +
      homeworkSubmittedCount * settings.xpRules.homework_submit;

    return {
      id: s.id,
      firstName: s.first_name,
      lastName: s.last_name,
      username: s.username,
      grade: s.grade,
      birthDate: s.birth_date,
      school: s.school,
      interests: s.interests,
      googleEmail: s.google_email,
      divisionId: s.division_id,
      divisionName: division?.name ?? "Assigned Division",
      recommendedGrades: division?.recommended_grades ?? "",
      status: s.status,
      photoConsent: s.photo_consent,
      emergencyContactName: emergency?.name ?? "",
      emergencyContactPhone: emergency?.phone ?? "",
      classroomCode: approvedLinks.code,
      classroomLink: approvedLinks.link,
      attendanceCount: childAttendance,
      totalSessions: subjects.length || 10,
      homeworkSubmittedCount,
      totalAssignments: Math.max(
        divisionAssignments.length,
        subjects.length || 10
      ),
      totalXp,
      homework,
      badges,
      certificateUnlocked: childAttendance >= settings.certificateMinAttendance,
    };
  });

  const announcements: ParentAnnouncementItem[] = (
    announcementsRes.data ?? []
  ).map((a) => ({
    id: a.id,
    title: a.title,
    message: a.message,
    actionLabel: a.action_label,
    actionHref: a.action_href,
    divisionId: a.division_id,
  }));

  const campEndMs = Date.parse(`${settings.campEndDate}T23:59:59-04:00`);
  const isCampFinished = !Number.isNaN(campEndMs) && Date.now() > campEndMs;

  return {
    isPreview: false,
    parentName: ctx.profile?.full_name ?? "Parent",
    parentEmail: ctx.profile?.email ?? ctx.user.email ?? "",
    campSettings: settings,
    announcements,
    children,
    feedbackSubmitted: (feedbackRes.data ?? []).length > 0,
    isCampFinished,
  };
}
