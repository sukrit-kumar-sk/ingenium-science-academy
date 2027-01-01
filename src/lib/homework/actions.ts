"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { evaluateEligibleSubjectBadges } from "@/lib/gamification/engine";
import { getPublicCampSettings } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  assignmentUpsertSchema,
  gradeSubmissionSchema,
  homeworkSubmitSchema,
  type AssignmentUpsertInput,
  type GradeSubmissionInput,
  type HomeworkSubmitInput,
} from "@/lib/validation";
import type { Json, QuizQuestion, QuizSubmissionAnswer } from "@/types";
import type { ZodError } from "zod";

export type HomeworkActionResult<T = undefined> =
  | {
      ok: true;
      mode: "live" | "preview";
      message: string;
      data?: T;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string | undefined>;
    };

export interface HomeworkSubmitOutcome {
  quizScore: number;
  totalQuizQuestions: number;
  xpAwarded: number;
  badgeEarned: {
    label: string;
    accentColor: string;
    iconName: string;
  } | null;
}

function formatZodErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function parseQuizFromJson(raw: Json | null): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  const list: QuizQuestion[] = [];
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
        list.push({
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
  return list;
}

/**
 * Staff-only: creates or updates a division-tailored homework assignment
 * (instructions, optional quiz, upload toggle, due date, Google Doc link).
 */
export async function upsertAssignmentAction(
  input: AssignmentUpsertInput
): Promise<HomeworkActionResult<{ id?: number }>> {
  const parsed = assignmentUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted assignment fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: `Saved assignment "${parsed.data.title}" (preview mode).`,
      data: { id: parsed.data.id },
    };
  }

  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Staff authorization is required to manage assignments.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: `Saved assignment "${parsed.data.title}" (preview mode).`,
    };
  }

  const payload = {
    camp_year: parsed.data.camp_year ?? 2027,
    subject_id: parsed.data.subject_id,
    division_id: parsed.data.division_id,
    title: parsed.data.title,
    instructions: parsed.data.instructions,
    google_doc_link: parsed.data.google_doc_link,
    due_at: parsed.data.due_at
      ? new Date(parsed.data.due_at).toISOString()
      : null,
    allow_upload: parsed.data.allow_upload,
    is_published: parsed.data.is_published,
    quiz:
      parsed.data.quiz && parsed.data.quiz.length > 0
        ? (parsed.data.quiz as unknown as Json)
        : null,
  };

  if (parsed.data.id) {
    const { error } = await supabase
      .from("assignments")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: "Could not update assignment right now." };
    }

    revalidatePath("/staff/homework");
    revalidatePath("/student", "layout");
    return {
      ok: true,
      mode: "live",
      message: `Updated "${parsed.data.title}".`,
      data: { id: parsed.data.id },
    };
  }

  const { data: upserted, error } = await supabase
    .from("assignments")
    .upsert(payload, { onConflict: "subject_id,division_id" })
    .select("id")
    .single();

  if (error || !upserted) {
    return { ok: false, error: "Could not save assignment right now." };
  }

  revalidatePath("/staff/homework");
  revalidatePath("/student", "layout");
  return {
    ok: true,
    mode: "live",
    message: `Saved "${parsed.data.title}".`,
    data: { id: upserted.id },
  };
}

/**
 * Approved student-only: submits or saves a draft homework response (text,
 * auto-graded quiz answers, optional private storage file path).
 * Strictly prevents students from setting score/feedback/reviewed status.
 */
export async function submitHomeworkAction(
  input: HomeworkSubmitInput
): Promise<HomeworkActionResult<HomeworkSubmitOutcome>> {
  const parsed = homeworkSubmitSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your homework response and try again.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    const quizCount = parsed.data.quizAnswers.length;
    return {
      ok: true,
      mode: "preview",
      message:
        parsed.data.submitMode === "submitted"
          ? "Homework submitted! +20 XP (preview mode)"
          : "Draft saved (preview mode).",
      data: {
        quizScore: quizCount,
        totalQuizQuestions: quizCount,
        xpAwarded:
          parsed.data.submitMode === "submitted" ? 20 + quizCount * 5 : 0,
        badgeEarned:
          parsed.data.submitMode === "submitted"
            ? {
                label: "Physics",
                accentColor: "#38D6F5",
                iconName: "Magnet",
              }
            : null,
      },
    };
  }

  if (
    !ctx.user ||
    ctx.role !== "student" ||
    !ctx.isApprovedStudent ||
    !ctx.student
  ) {
    return {
      ok: false,
      error: "Only approved students can submit homework missions.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Could not connect to save your homework." };
  }

  const student = ctx.student;

  // Enforce per-student folder isolation if an uploaded file path is included
  if (
    parsed.data.filePath &&
    !parsed.data.filePath.startsWith(`${student.id}/`)
  ) {
    return {
      ok: false,
      error: "Invalid attachment path.",
    };
  }

  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, subject_id, division_id, quiz, is_published")
    .eq("id", parsed.data.assignmentId)
    .eq("division_id", student.division_id)
    .eq("is_published", true)
    .maybeSingle();

  if (!assignment) {
    return {
      ok: false,
      error: "This homework mission is not available for your division.",
    };
  }

  // Block edits once staff has already reviewed the submission
  const { data: existingSubmission } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assignment_id", assignment.id)
    .eq("student_id", student.id)
    .maybeSingle();

  if (existingSubmission?.status === "reviewed") {
    return {
      ok: false,
      error: "Your teacher already reviewed this mission, so it's locked!",
    };
  }

  const questions = parseQuizFromJson(assignment.quiz);
  const answerByQid = new Map(
    parsed.data.quizAnswers.map((a) => [a.questionId, a.selectedIndex])
  );

  const gradedQuizAnswers: QuizSubmissionAnswer[] = questions
    .filter((q) => answerByQid.has(q.id))
    .map((q) => {
      const selected = answerByQid.get(q.id) ?? -1;
      return {
        questionId: q.id,
        selectedIndex: selected,
        isCorrect: selected === q.correctIndex,
      };
    });

  const quizScore = gradedQuizAnswers.filter((a) => a.isCorrect).length;
  const nowIso = new Date().toISOString();

  const { error: upsertError } = await supabase.from("submissions").upsert(
    {
      assignment_id: assignment.id,
      student_id: student.id,
      answer: parsed.data.answer ? parsed.data.answer : null,
      file_path: parsed.data.filePath,
      quiz_answers:
        gradedQuizAnswers.length > 0
          ? (gradedQuizAnswers as unknown as Json)
          : null,
      quiz_score: questions.length > 0 ? quizScore : null,
      status: parsed.data.submitMode,
      submitted_at: parsed.data.submitMode === "submitted" ? nowIso : null,
    },
    { onConflict: "assignment_id,student_id" }
  );

  if (upsertError) {
    return {
      ok: false,
      error: "We couldn't save your mission right now. Please try again!",
    };
  }

  const settings = await getPublicCampSettings();
  let badgeEarned: HomeworkSubmitOutcome["badgeEarned"] = null;

  // Idempotent subject badge evaluation when student submits homework
  if (parsed.data.submitMode === "submitted") {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const [subjectRes, sessionsRes, attendanceRes] = await Promise.all([
        admin
          .from("subjects")
          .select("id, slug, title, day_number, accent_color, icon_name")
          .eq("id", assignment.subject_id)
          .maybeSingle(),
        admin
          .from("sessions")
          .select("id, subject_id")
          .eq("subject_id", assignment.subject_id)
          .eq("division_id", student.division_id),
        admin
          .from("attendance")
          .select("session_id, present")
          .eq("student_id", student.id)
          .eq("present", true),
      ]);

      const subject = subjectRes.data;
      const presentSessionIds = new Set(
        (attendanceRes.data ?? []).map((a) => a.session_id)
      );
      const attendedSubject = (sessionsRes.data ?? []).some((se) =>
        presentSessionIds.has(se.id)
      );

      if (subject && attendedSubject) {
        const eligible = evaluateEligibleSubjectBadges({
          subjects: [
            {
              id: subject.id,
              slug: subject.slug,
              title: subject.title,
              dayNumber: subject.day_number,
            },
          ],
          attendanceBySubject: new Set([subject.id]),
          submissionsBySubject: new Set([subject.id]),
        });

        const badge = eligible[0];
        if (badge) {
          const { error: badgeErr } = await admin.from("badges_earned").upsert(
            {
              student_id: student.id,
              subject_id: subject.id,
              badge_key: badge.badgeKey,
              xp_awarded: settings.xpRules.subject_badge,
            },
            { onConflict: "student_id,badge_key", ignoreDuplicates: true }
          );

          if (!badgeErr) {
            badgeEarned = {
              label: subject.title,
              accentColor: subject.accent_color,
              iconName: subject.icon_name,
            };
          }
        }
      }
    }
  }

  revalidatePath("/student", "layout");
  revalidatePath("/parent");

  const xpAwarded =
    parsed.data.submitMode === "submitted"
      ? settings.xpRules.homework_submit +
        quizScore * settings.xpRules.quiz_correct +
        (badgeEarned ? settings.xpRules.subject_badge : 0)
      : 0;

  return {
    ok: true,
    mode: "live",
    message:
      parsed.data.submitMode === "submitted"
        ? `Homework submitted! +${xpAwarded} XP`
        : "Draft saved!",
    data: {
      quizScore,
      totalQuizQuestions: questions.length,
      xpAwarded,
      badgeEarned,
    },
  };
}

/**
 * Staff-only: grades a student's homework submission with score + encouraging
 * feedback and marks status = 'reviewed'.
 */
export async function gradeSubmissionAction(
  input: GradeSubmissionInput
): Promise<HomeworkActionResult> {
  const parsed = gradeSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please enter a valid score and feedback note.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: "Review and feedback saved (preview mode).",
    };
  }

  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Staff authorization is required to grade submissions.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: "Review and feedback saved (preview mode).",
    };
  }

  const { error } = await supabase
    .from("submissions")
    .update({
      score: parsed.data.score,
      feedback: parsed.data.feedback,
      status: "reviewed",
      reviewed_at: new Date().toISOString(),
      reviewed_by: ctx.user.id,
    })
    .eq("id", parsed.data.submissionId);

  if (error) {
    return {
      ok: false,
      error: "Could not save grade and feedback right now.",
    };
  }

  revalidatePath("/staff/homework");
  revalidatePath("/student", "layout");
  revalidatePath("/parent");

  return {
    ok: true,
    mode: "live",
    message: "Grade and feedback saved!",
  };
}
