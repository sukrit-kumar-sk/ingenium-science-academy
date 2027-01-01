import { redirect } from "next/navigation";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { getCurrentUserContext } from "@/lib/auth/session";
import { getStaffDashboardData } from "@/lib/staff/data";
import {
  FALLBACK_CAMP_SETTINGS,
  getPublicCampSettings,
  getPublicDivisions,
  getPublicSubjects,
  getPublicTeachers,
} from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json, QuizQuestion, QuizSubmissionAnswer } from "@/types";
import {
  getPreviewStaffHomeworkPageData,
  getPreviewStudentHomeworkMission,
  type HomeworkAssignmentDetail,
  type StaffHomeworkPageData,
  type StaffSubmissionRecord,
  type StudentHomeworkMissionData,
} from "./preview-data";

function parseQuizQuestions(raw: Json | null): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  const questions: QuizQuestion[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const obj = item as Record<string, Json | undefined>;
    if (
      typeof obj.id === "string" &&
      typeof obj.prompt === "string" &&
      Array.isArray(obj.options) &&
      typeof obj.correctIndex === "number"
    ) {
      const options = obj.options.filter(
        (opt): opt is string => typeof opt === "string"
      );
      if (options.length >= 2) {
        questions.push({
          id: obj.id,
          prompt: obj.prompt,
          options,
          correctIndex: obj.correctIndex,
          explanation:
            typeof obj.explanation === "string" ? obj.explanation : undefined,
        });
      }
    }
  }
  return questions;
}

function parseQuizAnswers(raw: Json | null): QuizSubmissionAnswer[] {
  if (!Array.isArray(raw)) return [];
  const answers: QuizSubmissionAnswer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const obj = item as Record<string, Json | undefined>;
    if (
      typeof obj.questionId === "string" &&
      typeof obj.selectedIndex === "number" &&
      typeof obj.isCorrect === "boolean"
    ) {
      answers.push({
        questionId: obj.questionId,
        selectedIndex: obj.selectedIndex,
        isCorrect: obj.isCorrect,
      });
    }
  }
  return answers;
}

/**
 * Server-only loader for `/student/homework/[day]`.
 * Enforces approved student auth in live mode and generates a short-lived
 * signed download URL for any private `homework-uploads` attachment.
 */
export async function getStudentHomeworkMission(
  dayNumber: number
): Promise<StudentHomeworkMissionData | null> {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 10) {
    return null;
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return getPreviewStudentHomeworkMission(dayNumber);
  }

  if (!ctx.user) {
    redirect(`/login?next=/student/homework/${dayNumber}`);
  }

  if (ctx.role !== "student") {
    redirect(getDashboardPathForRole(ctx.role, ctx.isApprovedStudent));
  }

  if (!ctx.isApprovedStudent || !ctx.student) {
    redirect("/pending-approval");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewStudentHomeworkMission(dayNumber);
  }

  const student = ctx.student;
  const settings = await getPublicCampSettings();
  const campYear = settings.campYear ?? FALLBACK_CAMP_SETTINGS.campYear;

  const [divisions, subjects, teachers] = await Promise.all([
    getPublicDivisions(campYear),
    getPublicSubjects(campYear),
    getPublicTeachers(campYear),
  ]);

  const subject = subjects.find((s) => s.day_number === dayNumber);
  if (!subject) return null;

  const division = divisions.find((d) => d.id === student.division_id);
  const teacherName =
    (subject.teacher_id
      ? teachers.find((t) => t.id === subject.teacher_id)?.name
      : null) ?? "Ingenium Instructor";

  const { data: assignmentRow } = await supabase
    .from("assignments")
    .select("*")
    .eq("subject_id", subject.id)
    .eq("division_id", student.division_id)
    .eq("is_published", true)
    .maybeSingle();

  if (!assignmentRow) {
    return null;
  }

  const { data: submissionRow } = await supabase
    .from("submissions")
    .select("*")
    .eq("assignment_id", assignmentRow.id)
    .eq("student_id", student.id)
    .maybeSingle();

  let fileSignedUrl: string | null = null;
  if (submissionRow?.file_path) {
    const { data: signed } = await supabase.storage
      .from("homework-uploads")
      .createSignedUrl(submissionRow.file_path, 900);
    fileSignedUrl = signed?.signedUrl ?? null;
  }

  const assignment: HomeworkAssignmentDetail = {
    id: assignmentRow.id,
    subjectId: subject.id,
    dayNumber: subject.day_number,
    date: subject.date,
    week: subject.week,
    subjectTitle: subject.title,
    subjectSlug: subject.slug,
    accentColor: subject.accent_color,
    iconName: subject.icon_name,
    imageUrl: subject.image_url,
    teacherName,
    divisionId: student.division_id,
    divisionName: division?.name ?? "Explorer Division",
    title: assignmentRow.title,
    instructions: assignmentRow.instructions,
    googleDocLink: assignmentRow.google_doc_link,
    dueAt: assignmentRow.due_at,
    allowUpload: assignmentRow.allow_upload,
    isPublished: assignmentRow.is_published,
    quiz: parseQuizQuestions(assignmentRow.quiz),
  };

  return {
    isPreview: false,
    studentFirstName: student.first_name,
    divisionName: division?.name ?? "Explorer Division",
    assignment,
    submission: {
      id: submissionRow?.id ?? null,
      answer: submissionRow?.answer ?? "",
      filePath: submissionRow?.file_path ?? null,
      fileSignedUrl,
      quizAnswers: parseQuizAnswers(submissionRow?.quiz_answers ?? null),
      quizScore: submissionRow?.quiz_score ?? null,
      score: submissionRow?.score ?? null,
      feedback: submissionRow?.feedback ?? null,
      status: submissionRow?.status ?? ("not_started" as const),
      submittedAt: submissionRow?.submitted_at ?? null,
      reviewedAt: submissionRow?.reviewed_at ?? null,
    },
    xpRewardSubmit: settings.xpRules.homework_submit,
    xpRewardQuizCorrect: settings.xpRules.quiz_correct,
    xpRewardBadge: settings.xpRules.subject_badge,
  };
}

/**
 * Server-only loader for `/staff/homework`.
 * Enforces `role === 'staff'` in live mode and generates short-lived signed
 * URLs for student attachments stored in the private `homework-uploads` bucket.
 */
export async function getStaffHomeworkPageData(): Promise<StaffHomeworkPageData> {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return getPreviewStaffHomeworkPageData();
  }

  const staffData = await getStaffDashboardData();
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewStaffHomeworkPageData();
  }

  const campYear = staffData.settings.campYear;
  const [assignmentsRes, submissionsRes] = await Promise.all([
    supabase
      .from("assignments")
      .select("*")
      .eq("camp_year", campYear)
      .order("id", { ascending: true }),
    supabase
      .from("submissions")
      .select("*")
      .order("submitted_at", { ascending: false, nullsFirst: false }),
  ]);

  const subjectById = new Map(staffData.subjects.map((s) => [s.id, s]));
  const divisionById = new Map(staffData.divisions.map((d) => [d.id, d]));
  const teacherById = new Map(staffData.teachers.map((t) => [t.id, t]));
  const studentById = new Map(staffData.registrations.map((r) => [r.id, r]));

  const assignments: HomeworkAssignmentDetail[] = (assignmentsRes.data ?? [])
    .map((row) => {
      const subject = subjectById.get(row.subject_id);
      const division = divisionById.get(row.division_id);
      const teacher = subject?.teacher_id
        ? teacherById.get(subject.teacher_id)
        : undefined;

      return {
        id: row.id,
        subjectId: row.subject_id,
        dayNumber: subject?.day_number ?? 1,
        date: subject?.date ?? staffData.settings.campStartDate,
        week: subject?.week ?? 1,
        subjectTitle: subject?.title ?? "Science Subject",
        subjectSlug: subject?.slug ?? "science",
        accentColor: subject?.accent_color ?? "#38D6F5",
        iconName: subject?.icon_name ?? "Atom",
        imageUrl: subject?.image_url ?? null,
        teacherName: teacher?.name ?? "Ingenium Instructor",
        divisionId: row.division_id,
        divisionName: division?.name ?? "Division",
        title: row.title,
        instructions: row.instructions,
        googleDocLink: row.google_doc_link,
        dueAt: row.due_at,
        allowUpload: row.allow_upload,
        isPublished: row.is_published,
        quiz: parseQuizQuestions(row.quiz),
      };
    })
    .sort((a, b) => a.dayNumber - b.dayNumber || a.divisionId - b.divisionId);

  const assignmentById = new Map(assignments.map((a) => [a.id, a]));

  const rawSubmissions = submissionsRes.data ?? [];
  const submissions: StaffSubmissionRecord[] = await Promise.all(
    rawSubmissions.map(async (sub) => {
      const assignment = assignmentById.get(sub.assignment_id);
      const student = studentById.get(sub.student_id);

      let fileSignedUrl: string | null = null;
      if (sub.file_path) {
        const { data: signed } = await supabase.storage
          .from("homework-uploads")
          .createSignedUrl(sub.file_path, 900);
        fileSignedUrl = signed?.signedUrl ?? null;
      }

      return {
        id: sub.id,
        assignmentId: sub.assignment_id,
        assignmentTitle: assignment?.title ?? "Mission Assignment",
        dayNumber: assignment?.dayNumber ?? 1,
        subjectTitle: assignment?.subjectTitle ?? "Science",
        accentColor: assignment?.accentColor ?? "#38D6F5",
        divisionId: assignment?.divisionId ?? student?.division_id ?? 1,
        divisionName:
          assignment?.divisionName ?? student?.division_name ?? "Division",
        studentId: sub.student_id,
        studentName: student
          ? `${student.first_name} ${student.last_name}`.trim()
          : "Student",
        studentUsername: student?.username ?? "student",
        answer: sub.answer,
        filePath: sub.file_path,
        fileSignedUrl,
        quizAnswers: parseQuizAnswers(sub.quiz_answers),
        quizQuestions: assignment?.quiz ?? [],
        quizScore: sub.quiz_score,
        score: sub.score,
        feedback: sub.feedback,
        status: sub.status,
        submittedAt: sub.submitted_at,
        reviewedAt: sub.reviewed_at,
      };
    })
  );

  return {
    isPreview: false,
    divisions: staffData.divisions,
    subjects: staffData.subjects,
    assignments,
    submissions,
    needsGradingCount: submissions.filter((s) => s.status === "submitted")
      .length,
  };
}
