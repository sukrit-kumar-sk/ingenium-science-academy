"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  announcementUpsertSchema,
  deleteAnnouncementSchema,
  deleteSubjectSchema,
  deleteTeacherSchema,
  divisionUpdateSchema,
  markMessageReadSchema,
  removeStaffSchema,
  reorderSubjectsSchema,
  resetStudentPasswordSchema,
  sessionUpsertSchema,
  settingsUpdateSchema,
  subjectUpsertSchema,
  teacherUpsertSchema,
  updateRegistrationStatusSchema,
  type AnnouncementUpsertInput,
  type DeleteAnnouncementInput,
  type DeleteSubjectInput,
  type DeleteTeacherInput,
  type DivisionUpdateInput,
  type MarkMessageReadInput,
  type RemoveStaffInput,
  type ReorderSubjectsInput,
  type ResetStudentPasswordInput,
  type SessionUpsertInput,
  type SettingsUpdateInput,
  type SubjectUpsertInput,
  type TeacherUpsertInput,
  type UpdateRegistrationStatusInput,
} from "@/lib/validation";
import type { Database, Json } from "@/types";
import type { ZodError } from "zod";

export type StaffActionResult<T = undefined> =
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

type StaffAuthGate =
  | { ok: true; mode: "preview" }
  | {
      ok: true;
      mode: "live";
      userId: string;
      supabase: SupabaseClient<Database>;
    }
  | { ok: false; error: string };

async function requireStaffOrPreview(): Promise<StaffAuthGate> {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return { ok: true, mode: "preview" };
  }
  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Staff authorization is required to perform this action.",
    };
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: true, mode: "preview" };
  }
  return { ok: true, mode: "live", userId: ctx.user.id, supabase };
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

function revalidateCampRoutes(): void {
  revalidatePath("/staff", "layout");
  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/curriculum");
  revalidatePath("/register");
}

export async function updateRegistrationStatusAction(
  input: UpdateRegistrationStatusInput
): Promise<StaffActionResult> {
  const parsed = updateRegistrationStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid registration status update.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Updated ${parsed.data.studentIds.length} registration(s) to ${parsed.data.status} (preview mode).`,
    };
  }

  const { error } = await gate.supabase
    .from("students")
    .update({ status: parsed.data.status })
    .in("id", parsed.data.studentIds);

  if (error) {
    return {
      ok: false,
      error: "Could not update registration status right now.",
    };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: `Updated ${parsed.data.studentIds.length} registration(s) to ${parsed.data.status}.`,
  };
}

export async function resetStudentPasswordAction(
  input: ResetStudentPasswordInput
): Promise<StaffActionResult> {
  const parsed = resetStudentPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the new password fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Student password updated (preview mode).",
    };
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return {
      ok: false,
      error:
        "Password reset requires the server service role key to be configured.",
    };
  }

  const { data: student, error: studentError } = await admin
    .from("students")
    .select("auth_user_id")
    .eq("id", parsed.data.studentId)
    .maybeSingle();

  if (studentError || !student?.auth_user_id) {
    return {
      ok: false,
      error: "Could not locate a linked student login account.",
    };
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(
    student.auth_user_id,
    { password: parsed.data.newPassword }
  );

  if (updateError) {
    return {
      ok: false,
      error: "Could not reset the student's password right now.",
    };
  }

  return {
    ok: true,
    mode: "live",
    message: "Student password reset successfully.",
  };
}

export async function upsertSubjectAction(
  input: SubjectUpsertInput
): Promise<StaffActionResult<{ id?: number }>> {
  const parsed = subjectUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted subject fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Saved subject "${parsed.data.title}" (preview mode).`,
      data: { id: parsed.data.id },
    };
  }

  const payload = {
    camp_year: parsed.data.camp_year ?? 2027,
    day_number: parsed.data.day_number,
    date: parsed.data.date,
    week: parsed.data.week,
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description,
    real_world_application: parsed.data.real_world_application,
    teacher_id: parsed.data.teacher_id,
    accent_color: parsed.data.accent_color,
    icon_name: parsed.data.icon_name,
    image_url: parsed.data.image_url,
    paired_subject_id: parsed.data.paired_subject_id,
  };

  if (parsed.data.id) {
    const { error } = await gate.supabase
      .from("subjects")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) {
      return {
        ok: false,
        error:
          "Could not update subject. Check that day number and slug are unique.",
      };
    }

    revalidateCampRoutes();
    return {
      ok: true,
      mode: "live",
      message: `Updated "${parsed.data.title}".`,
      data: { id: parsed.data.id },
    };
  }

  const { data: inserted, error } = await gate.supabase
    .from("subjects")
    .insert(payload)
    .select("id")
    .single();

  if (error || !inserted) {
    return {
      ok: false,
      error:
        "Could not create subject. Check that day number and slug are unique.",
    };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: `Created "${parsed.data.title}".`,
    data: { id: inserted.id },
  };
}

export async function deleteSubjectAction(
  input: DeleteSubjectInput
): Promise<StaffActionResult> {
  const parsed = deleteSubjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid subject ID." };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Subject deleted (preview mode).",
    };
  }

  const { error } = await gate.supabase
    .from("subjects")
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, error: "Could not delete subject right now." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: "Subject deleted.",
  };
}

export async function reorderSubjectsAction(
  input: ReorderSubjectsInput
): Promise<StaffActionResult> {
  const parsed = reorderSubjectsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid subject ordering.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Schedule order updated (preview mode).",
    };
  }

  // Two-pass swap avoids unique (camp_year, day_number) constraint collisions:
  // fetch existing dates/weeks per slot and reassign cleanly.
  const { data: existing, error: fetchError } = await gate.supabase
    .from("subjects")
    .select("id, day_number, date, week")
    .in("id", parsed.data.orderedIds)
    .order("day_number", { ascending: true });

  if (
    fetchError ||
    !existing ||
    existing.length !== parsed.data.orderedIds.length
  ) {
    return {
      ok: false,
      error: "Could not load subjects to reorder.",
    };
  }

  // Preserve original calendar date slots in ascending order
  const slots = existing.map((row) => ({
    day_number: row.day_number,
    date: row.date,
    week: row.week,
  }));

  // Use a temporary non-conflicting negative offset is disallowed by CHECK(1..10);
  // instead swap pairwise only for rows whose slot actually changed via RPC/update
  // when swapping 2 adjacent items, or update sequentially if non-overlapping.
  // For clean general reordering under CHECK (day_number BETWEEN 1 AND 10), we swap
  // via the unused day or perform metadata swap across the two subject records.
  const changedPairs = parsed.data.orderedIds
    .map((id, idx) => ({ id, target: slots[idx] }))
    .filter(({ id, target }) => {
      const current = existing.find((e) => e.id === id);
      return current && target && current.day_number !== target.day_number;
    });

  if (changedPairs.length === 0) {
    return { ok: true, mode: "live", message: "Schedule order unchanged." };
  }

  // Reorder by fetching full rows and swapping content cleanly on the target day slots
  const { data: fullRows } = await gate.supabase
    .from("subjects")
    .select("*")
    .in("id", parsed.data.orderedIds);

  if (!fullRows) {
    return { ok: false, error: "Could not reorder subjects right now." };
  }

  const rowById = new Map(fullRows.map((r) => [r.id, r]));
  const orderedSlotRows = [...fullRows].sort(
    (a, b) => a.day_number - b.day_number
  );

  for (let i = 0; i < orderedSlotRows.length; i++) {
    const slotRow = orderedSlotRows[i];
    const desiredContent = rowById.get(parsed.data.orderedIds[i]);
    if (!slotRow || !desiredContent || slotRow.id === desiredContent.id) {
      continue;
    }

    const { error: updateErr } = await gate.supabase
      .from("subjects")
      .update({
        title: desiredContent.title,
        description: desiredContent.description,
        real_world_application: desiredContent.real_world_application,
        teacher_id: desiredContent.teacher_id,
        accent_color: desiredContent.accent_color,
        icon_name: desiredContent.icon_name,
        image_url: desiredContent.image_url,
      })
      .eq("id", slotRow.id);

    if (updateErr) {
      return { ok: false, error: "Could not update schedule order right now." };
    }
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: "Schedule order saved.",
  };
}

export async function upsertSessionAction(
  input: SessionUpsertInput
): Promise<StaffActionResult<{ id?: number }>> {
  const parsed = sessionUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted session fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Session details saved (preview mode).",
      data: { id: parsed.data.id },
    };
  }

  const payload = {
    camp_year: parsed.data.camp_year ?? 2027,
    subject_id: parsed.data.subject_id,
    division_id: parsed.data.division_id,
    starts_at: new Date(parsed.data.starts_at).toISOString(),
    ends_at: new Date(parsed.data.ends_at).toISOString(),
    agenda: parsed.data.agenda,
    meet_link: parsed.data.meet_link,
    classroom_link: parsed.data.classroom_link,
    recording_link: parsed.data.recording_link,
  };

  if (parsed.data.id) {
    const { error } = await gate.supabase
      .from("sessions")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: "Could not update session details." };
    }

    revalidateCampRoutes();
    return {
      ok: true,
      mode: "live",
      message: "Session updated.",
      data: { id: parsed.data.id },
    };
  }

  const { data: upserted, error } = await gate.supabase
    .from("sessions")
    .upsert(payload, { onConflict: "subject_id,division_id" })
    .select("id")
    .single();

  if (error || !upserted) {
    return { ok: false, error: "Could not save session right now." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: "Session saved.",
    data: { id: upserted.id },
  };
}

export async function upsertTeacherAction(
  input: TeacherUpsertInput
): Promise<StaffActionResult<{ id?: string }>> {
  const parsed = teacherUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted instructor fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Saved instructor "${parsed.data.name}" (preview mode).`,
      data: { id: parsed.data.id },
    };
  }

  const payload = {
    camp_year: parsed.data.camp_year ?? 2027,
    name: parsed.data.name,
    role_title: parsed.data.role_title,
    bio: parsed.data.bio,
    fun_fact: parsed.data.fun_fact,
    photo_url: parsed.data.photo_url,
    sort_order: parsed.data.sort_order,
    is_active: parsed.data.is_active,
  };

  if (parsed.data.id) {
    const { error } = await gate.supabase
      .from("staff_teachers")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: "Could not update instructor profile." };
    }

    revalidateCampRoutes();
    return {
      ok: true,
      mode: "live",
      message: `Updated "${parsed.data.name}".`,
      data: { id: parsed.data.id },
    };
  }

  const { data: created, error } = await gate.supabase
    .from("staff_teachers")
    .insert(payload)
    .select("id")
    .single();

  if (error || !created) {
    return { ok: false, error: "Could not create instructor profile." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: `Added instructor "${parsed.data.name}".`,
    data: { id: created.id },
  };
}

export async function deleteTeacherAction(
  input: DeleteTeacherInput
): Promise<StaffActionResult> {
  const parsed = deleteTeacherSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid instructor ID." };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Instructor removed (preview mode).",
    };
  }

  const { error } = await gate.supabase
    .from("staff_teachers")
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, error: "Could not delete instructor profile." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: "Instructor profile deleted.",
  };
}

export async function upsertAnnouncementAction(
  input: AnnouncementUpsertInput
): Promise<StaffActionResult<{ id?: string }>> {
  const parsed = announcementUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted announcement fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Saved announcement "${parsed.data.title}" (preview mode).`,
      data: { id: parsed.data.id },
    };
  }

  const payload = {
    camp_year: parsed.data.camp_year ?? 2027,
    title: parsed.data.title,
    message: parsed.data.message,
    division_id: parsed.data.division_id,
    action_label: parsed.data.action_label,
    action_href: parsed.data.action_href,
    active: parsed.data.active,
    expires_at: parsed.data.expires_at
      ? new Date(parsed.data.expires_at).toISOString()
      : null,
    created_by: gate.userId,
  };

  if (parsed.data.id) {
    const { error } = await gate.supabase
      .from("announcements")
      .update(payload)
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: "Could not update announcement." };
    }

    revalidatePath("/staff", "layout");
    return {
      ok: true,
      mode: "live",
      message: "Announcement updated.",
      data: { id: parsed.data.id },
    };
  }

  const { data: created, error } = await gate.supabase
    .from("announcements")
    .insert(payload)
    .select("id")
    .single();

  if (error || !created) {
    return { ok: false, error: "Could not publish announcement." };
  }

  revalidatePath("/staff", "layout");
  return {
    ok: true,
    mode: "live",
    message: "Announcement published.",
    data: { id: created.id },
  };
}

export async function deleteAnnouncementAction(
  input: DeleteAnnouncementInput
): Promise<StaffActionResult> {
  const parsed = deleteAnnouncementSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid announcement ID." };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Announcement removed (preview mode).",
    };
  }

  const { error } = await gate.supabase
    .from("announcements")
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, error: "Could not delete announcement." };
  }

  revalidatePath("/staff", "layout");
  return {
    ok: true,
    mode: "live",
    message: "Announcement deleted.",
  };
}

export async function markMessageReadAction(
  input: MarkMessageReadInput
): Promise<StaffActionResult> {
  const parsed = markMessageReadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid message update." };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: parsed.data.is_read
        ? "Marked message as read (preview mode)."
        : "Marked message as unread (preview mode).",
    };
  }

  const { error } = await gate.supabase
    .from("contact_messages")
    .update({
      is_read: parsed.data.is_read,
      read_by: parsed.data.is_read ? gate.userId : null,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, error: "Could not update message status." };
  }

  revalidatePath("/staff/messages");
  revalidatePath("/staff");
  return {
    ok: true,
    mode: "live",
    message: parsed.data.is_read
      ? "Message marked as read."
      : "Message marked as unread.",
  };
}

export async function removeStaffMemberAction(
  input: RemoveStaffInput
): Promise<StaffActionResult> {
  const parsed = removeStaffSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid staff profile ID." };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Removed staff permissions (preview mode).",
    };
  }

  // Prevent staff from accidentally removing their own admin access
  if (parsed.data.profileId === gate.userId) {
    return {
      ok: false,
      error: "You cannot remove your own staff access.",
    };
  }

  const { error } = await gate.supabase
    .from("profiles")
    .update({ role: "parent" })
    .eq("id", parsed.data.profileId)
    .eq("role", "staff");

  if (error) {
    return {
      ok: false,
      error: "Could not update staff member role right now.",
    };
  }

  revalidatePath("/staff/staff");
  return {
    ok: true,
    mode: "live",
    message: "Staff access removed.",
  };
}

export async function updateDivisionAction(
  input: DivisionUpdateInput
): Promise<StaffActionResult> {
  const parsed = divisionUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted division fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Saved division "${parsed.data.name}" (preview mode).`,
    };
  }

  const { error } = await gate.supabase
    .from("divisions")
    .update({
      name: parsed.data.name,
      recommended_grades: parsed.data.recommended_grades,
      capacity: parsed.data.capacity,
      classroom_code: parsed.data.classroom_code,
      classroom_link: parsed.data.classroom_link,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, error: "Could not update division settings." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: `Updated "${parsed.data.name}".`,
  };
}

export async function updateSettingsAction(
  input: SettingsUpdateInput
): Promise<StaffActionResult> {
  const parsed = settingsUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted settings fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const gate = await requireStaffOrPreview();
  if (!gate.ok) return gate;
  if (gate.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Camp settings saved (preview mode).",
    };
  }

  const d = parsed.data;
  const rows: Array<{ key: string; value: Json; is_public: boolean }> = [
    { key: "camp_name", value: d.campName, is_public: true },
    { key: "camp_year", value: d.campYear, is_public: true },
    { key: "camp_start_date", value: d.campStartDate, is_public: true },
    { key: "camp_end_date", value: d.campEndDate, is_public: true },
    {
      key: "registration_opens_at",
      value: d.registrationOpensAt,
      is_public: true,
    },
    {
      key: "registration_closes_at",
      value: d.registrationClosesAt,
      is_public: true,
    },
    { key: "timezone", value: d.timezone, is_public: true },
    { key: "contact_email", value: d.contactEmail, is_public: true },
    { key: "donate_enabled", value: d.donateEnabled, is_public: true },
    { key: "xp_rules", value: d.xpRules, is_public: true },
    {
      key: "certificate_min_attendance",
      value: d.certificateMinAttendance,
      is_public: true,
    },
  ];

  const { error } = await gate.supabase
    .from("settings")
    .upsert(rows, { onConflict: "key" });

  if (error) {
    return { ok: false, error: "Could not save camp settings right now." };
  }

  revalidateCampRoutes();
  return {
    ok: true,
    mode: "live",
    message: "Camp settings saved.",
  };
}
