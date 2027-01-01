"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { evaluateEligibleSubjectBadges } from "@/lib/gamification/engine";
import { getPublicCampSettings } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  attendanceToggleSchema,
  bulkAttendanceSchema,
  type AttendanceToggleInput,
  type BulkAttendanceInput,
} from "@/lib/validation";

export type AttendanceActionResult =
  | {
      ok: true;
      mode: "live" | "preview";
      message: string;
      badgesAwardedCount?: number;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Staff-only: toggles a single student's attendance for a session and
 * idempotently awards the subject badge if they also submitted homework.
 */
export async function toggleAttendanceAction(
  input: AttendanceToggleInput
): Promise<AttendanceActionResult> {
  const parsed = attendanceToggleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid attendance selection." };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: parsed.data.present
        ? "Marked present (preview mode)."
        : "Marked absent (preview mode).",
    };
  }

  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Staff authorization is required to record attendance.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: "Attendance updated (preview mode).",
    };
  }

  const { error } = await supabase.from("attendance").upsert(
    {
      session_id: parsed.data.sessionId,
      student_id: parsed.data.studentId,
      present: parsed.data.present,
      marked_by: ctx.user.id,
      marked_at: new Date().toISOString(),
    },
    { onConflict: "session_id,student_id" }
  );

  if (error) {
    return { ok: false, error: "Could not save attendance right now." };
  }

  let badgesAwardedCount = 0;

  if (parsed.data.present) {
    badgesAwardedCount = await awardEligibleBadgesForSession(
      supabase,
      parsed.data.sessionId,
      [parsed.data.studentId]
    );
  }

  revalidatePath("/staff/attendance");
  revalidatePath("/student", "layout");
  revalidatePath("/parent");

  return {
    ok: true,
    mode: "live",
    message: parsed.data.present ? "Marked present." : "Marked absent.",
    badgesAwardedCount,
  };
}

/**
 * Staff-only: bulk marks all students in a division session present/absent.
 */
export async function markBulkAttendanceAction(
  input: BulkAttendanceInput
): Promise<AttendanceActionResult> {
  const parsed = bulkAttendanceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid bulk attendance request." };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: `Marked ${parsed.data.studentIds.length} students ${parsed.data.present ? "present" : "absent"} (preview mode).`,
    };
  }

  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Staff authorization is required to record attendance.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: "Bulk attendance updated (preview mode).",
    };
  }

  const nowIso = new Date().toISOString();
  const rows = parsed.data.studentIds.map((studentId) => ({
    session_id: parsed.data.sessionId,
    student_id: studentId,
    present: parsed.data.present,
    marked_by: ctx.user!.id,
    marked_at: nowIso,
  }));

  const { error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "session_id,student_id" });

  if (error) {
    return { ok: false, error: "Could not save bulk attendance right now." };
  }

  let badgesAwardedCount = 0;
  if (parsed.data.present) {
    badgesAwardedCount = await awardEligibleBadgesForSession(
      supabase,
      parsed.data.sessionId,
      parsed.data.studentIds
    );
  }

  revalidatePath("/staff/attendance");
  revalidatePath("/student", "layout");
  revalidatePath("/parent");

  return {
    ok: true,
    mode: "live",
    message: `Marked ${parsed.data.studentIds.length} students ${parsed.data.present ? "present" : "absent"}.`,
    badgesAwardedCount,
  };
}

async function awardEligibleBadgesForSession(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>,
  sessionId: number,
  studentIds: string[]
): Promise<number> {
  const { data: session } = await supabase
    .from("sessions")
    .select("subject_id, division_id")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) return 0;

  const [subjectRes, assignmentRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, title, day_number")
      .eq("id", session.subject_id)
      .maybeSingle(),
    supabase
      .from("assignments")
      .select("id")
      .eq("subject_id", session.subject_id)
      .eq("division_id", session.division_id)
      .maybeSingle(),
  ]);

  const subject = subjectRes.data;
  const assignment = assignmentRes.data;
  if (!subject || !assignment) return 0;

  const { data: submittedRows } = await supabase
    .from("submissions")
    .select("student_id")
    .eq("assignment_id", assignment.id)
    .in("student_id", studentIds)
    .in("status", ["submitted", "reviewed"]);

  const submittedStudentIds = (submittedRows ?? []).map((r) => r.student_id);
  if (submittedStudentIds.length === 0) return 0;

  const settings = await getPublicCampSettings();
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
  if (!badge) return 0;

  const badgeRows = submittedStudentIds.map((studentId) => ({
    student_id: studentId,
    subject_id: subject.id,
    badge_key: badge.badgeKey,
    xp_awarded: settings.xpRules.subject_badge,
  }));

  const { error } = await supabase.from("badges_earned").upsert(badgeRows, {
    onConflict: "student_id,badge_key",
    ignoreDuplicates: true,
  });

  return error ? 0 : badgeRows.length;
}
