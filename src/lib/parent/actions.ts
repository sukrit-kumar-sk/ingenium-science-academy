"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { getPublicCampSettings } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  feedbackSurveySchema,
  parentResetChildPasswordSchema,
  parentUpdateChildInfoSchema,
  type FeedbackSurveyInput,
  type ParentResetChildPasswordInput,
  type ParentUpdateChildInfoInput,
} from "@/lib/validation";
import type { ZodError } from "zod";

export type ParentActionResult =
  | {
      ok: true;
      mode: "live" | "preview";
      message: string;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string | undefined>;
    };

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

/**
 * Updates non-privileged child info (school, interests, optional Google email,
 * photo consent) and emergency contact details. Strictly verifies parent
 * ownership of `studentId` in live mode and NEVER modifies `status`,
 * `division_id`, or `auth_user_id`.
 */
export async function parentUpdateChildInfoAction(
  input: ParentUpdateChildInfoInput
): Promise<ParentActionResult> {
  const parsed = parentUpdateChildInfoSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: "Child info and emergency contact saved (preview mode).",
    };
  }

  if (!ctx.user || ctx.role !== "parent") {
    return {
      ok: false,
      error: "Please sign in with your parent account to update child info.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: "Child info and emergency contact saved (preview mode).",
    };
  }

  // Verify explicit ownership before mutating
  const { data: ownedChild, error: ownershipError } = await supabase
    .from("students")
    .select("id")
    .eq("id", parsed.data.studentId)
    .eq("parent_id", ctx.user.id)
    .maybeSingle();

  if (ownershipError || !ownedChild) {
    return {
      ok: false,
      error:
        "You can only update information for your own registered children.",
    };
  }

  const { error: studentError } = await supabase
    .from("students")
    .update({
      school: parsed.data.school ? parsed.data.school : null,
      interests: parsed.data.interests ? parsed.data.interests : null,
      google_email: parsed.data.googleEmail ? parsed.data.googleEmail : null,
      photo_consent: parsed.data.photoConsent,
    })
    .eq("id", parsed.data.studentId)
    .eq("parent_id", ctx.user.id);

  if (studentError) {
    return {
      ok: false,
      error: "We couldn't save those changes right now. Please try again.",
    };
  }

  const { error: emergencyError } = await supabase
    .from("emergency_contacts")
    .upsert(
      {
        student_id: parsed.data.studentId,
        name: parsed.data.emergencyContactName,
        phone: parsed.data.emergencyContactPhone,
      },
      { onConflict: "student_id" }
    );

  if (emergencyError) {
    return {
      ok: false,
      error:
        "Child details saved, but we couldn't update the emergency contact. Please try again.",
    };
  }

  revalidatePath("/parent");
  return {
    ok: true,
    mode: "live",
    message: "Child details and emergency contact updated.",
  };
}

/**
 * Allows a parent to reset their own child's password (PLAN.md §2 #27).
 * Verifies parent ownership of `studentId` before calling server-only admin
 * auth update. Never logs passwords or personal data.
 */
export async function parentResetChildPasswordAction(
  input: ParentResetChildPasswordInput
): Promise<ParentActionResult> {
  const parsed = parentResetChildPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the password fields and try again.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: "Child password updated (preview mode).",
    };
  }

  if (!ctx.user || ctx.role !== "parent") {
    return {
      ok: false,
      error: "Please sign in with your parent account to reset a password.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const admin = createAdminSupabaseClient();
  if (!supabase || !admin) {
    return {
      ok: false,
      error:
        "Password reset requires server Supabase credentials to be configured.",
    };
  }

  const { data: ownedChild, error: ownershipError } = await supabase
    .from("students")
    .select("id, auth_user_id")
    .eq("id", parsed.data.studentId)
    .eq("parent_id", ctx.user.id)
    .maybeSingle();

  if (ownershipError || !ownedChild) {
    return {
      ok: false,
      error: "You can only reset passwords for your own children.",
    };
  }

  if (!ownedChild.auth_user_id) {
    return {
      ok: false,
      error:
        "This child's student login isn't linked yet. Please contact camp staff.",
    };
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(
    ownedChild.auth_user_id,
    { password: parsed.data.newPassword }
  );

  if (updateError) {
    return {
      ok: false,
      error: "We couldn't update your child's password right now. Try again.",
    };
  }

  return {
    ok: true,
    mode: "live",
    message: "Your child's password has been updated!",
  };
}

/**
 * Submits the optional end-of-camp feedback survey for parents or students.
 */
export async function submitFeedbackSurveyAction(
  input: FeedbackSurveyInput
): Promise<ParentActionResult> {
  const parsed = feedbackSurveySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your feedback responses and try again.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return {
      ok: true,
      mode: "preview",
      message: "Thank you for your feedback! (Saved in preview mode.)",
    };
  }

  if (!ctx.user) {
    return {
      ok: false,
      error: "Please sign in to submit the end-of-camp survey.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: true,
      mode: "preview",
      message: "Thank you for your feedback! (Saved in preview mode.)",
    };
  }

  const settings = await getPublicCampSettings();

  const { error } = await supabase.from("feedback_responses").insert({
    camp_year: settings.campYear,
    respondent_profile_id: ctx.user.id,
    respondent_role: parsed.data.respondentRole,
    student_id: parsed.data.studentId,
    rating: parsed.data.rating,
    favorite_part: parsed.data.favoritePart ? parsed.data.favoritePart : null,
    improvement_suggestion: parsed.data.improvementSuggestion
      ? parsed.data.improvementSuggestion
      : null,
    testimonial: parsed.data.testimonial ? parsed.data.testimonial : null,
    allow_public_testimonial: parsed.data.allowPublicTestimonial,
  });

  if (error) {
    return {
      ok: false,
      error: "We couldn't save your feedback right now. Please try again.",
    };
  }

  revalidatePath("/parent");
  return {
    ok: true,
    mode: "live",
    message:
      "Thank you for sharing your feedback with Ingenium Science Academy!",
  };
}
