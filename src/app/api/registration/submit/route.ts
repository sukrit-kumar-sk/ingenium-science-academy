import { NextResponse, type NextRequest } from "next/server";
import { studentUsernameToInternalEmail } from "@/lib/auth/constants";
import {
  checkSlidingWindowRateLimit,
  extractClientIp,
} from "@/lib/auth/rate-limit";
import { getCurrentUserContext } from "@/lib/auth/session";
import { FALLBACK_DIVISIONS, getPublicCampSettings } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { registrationSubmitSchema } from "@/lib/validation";
import type { RegistrationStatus } from "@/types";

const SUBMIT_LIMIT = 5;
const SUBMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const CONSENT_POLICY_VERSION = "2027-v1";

function sanitizeErrorMessage(message: string | undefined): string {
  if (!message) return "";
  return message
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .slice(0, 200);
}

function logRegistrationError(
  step: string,
  error: {
    code?: string | null;
    status?: number | null;
    name?: string | null;
    message?: string;
  }
): void {
  console.error("[api/registration/submit]", {
    step,
    code: error.code ?? null,
    status: error.status ?? null,
    name: error.name ?? null,
    message: sanitizeErrorMessage(error.message),
  });
}

export interface RegisteredChildResult {
  firstName: string;
  username: string;
  divisionId: number;
  status: Extract<RegistrationStatus, "pending" | "waitlist">;
}

/**
 * POST /api/registration/submit
 * Validates the 6-step registration payload with Zod, checks duplicate
 * usernames and live division capacity (switching cleanly to `waitlist` when
 * a division is full), records parent consent timestamps, and creates student
 * auth/profile/student/emergency/consent rows with cleanup on partial failure.
 *
 * NEVER logs personal data, passwords, or internal student emails (agents.md §4).
 */
export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkSlidingWindowRateLimit(
    "registration-submit",
    clientIp,
    SUBMIT_LIMIT,
    SUBMIT_WINDOW_MS
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many registration attempts right now. Please wait a few minutes before submitting again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Invalid submission data. Please review your form and try again.",
      },
      { status: 400 }
    );
  }

  const parsed = registrationSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const pathKey = issue.path.join(".") || "form";
      if (!fieldErrors[pathKey]) {
        fieldErrors[pathKey] = issue.message;
      }
    }

    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const { parent, children, emergencyContact, consents } = parsed.data;
  const admin = createAdminSupabaseClient();

  // Preview mode before Supabase is linked: validate everything and simulate
  // capacity-aware pending/waitlist results cleanly.
  if (!admin) {
    const previewSeats = new Map<number, number>();
    for (const div of FALLBACK_DIVISIONS) {
      previewSeats.set(div.id, div.seats_left);
    }

    const results: RegisteredChildResult[] = children.map((child) => {
      const remaining = previewSeats.get(child.divisionId) ?? 25;
      const status: "pending" | "waitlist" =
        remaining > 0 ? "pending" : "waitlist";
      if (remaining > 0) {
        previewSeats.set(child.divisionId, remaining - 1);
      }
      return {
        firstName: child.firstName,
        username: child.username,
        divisionId: child.divisionId,
        status,
      };
    });

    return NextResponse.json(
      {
        ok: true,
        mode: "preview",
        message:
          "Mission submitted in preview mode! Connect Supabase to store registrations and trigger confirmation emails.",
        results,
      },
      { status: 201 }
    );
  }

  // Live Supabase registration flow
  const settings = await getPublicCampSettings();
  const campYear = settings.campYear;
  const usernames = children.map((c) => c.username);

  // 1. Pre-check all child usernames in a single query before creating any auth users
  const { data: existingStudents, error: usernameCheckError } = await admin
    .from("students")
    .select("username")
    .in("username", usernames);

  if (usernameCheckError) {
    logRegistrationError("username_precheck", usernameCheckError);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't verify student usernames right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }

  if (existingStudents && existingStudents.length > 0) {
    const taken = new Set(existingStudents.map((s) => s.username));
    const fieldErrors: Record<string, string> = {};
    children.forEach((child, idx) => {
      if (taken.has(child.username)) {
        fieldErrors[`children.${idx}.username`] =
          "That username was just claimed. Please pick another one!";
      }
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "One or more chosen usernames are already taken. Please pick another username and try again.",
        fieldErrors,
      },
      { status: 409 }
    );
  }

  // 2. Verify all requested divisions exist and fetch live seat counts
  const uniqueDivisionIds = Array.from(
    new Set(children.map((child) => child.divisionId))
  );
  const { data: divisionRows, error: divisionError } = await admin
    .from("divisions")
    .select("id")
    .in("id", uniqueDivisionIds);

  if (
    divisionError ||
    !divisionRows ||
    divisionRows.length !== uniqueDivisionIds.length
  ) {
    if (divisionError) {
      logRegistrationError("division_check", divisionError);
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          "One of the selected divisions is no longer available. Please refresh and choose again.",
      },
      { status: 400 }
    );
  }

  const seatsByDivision = new Map<number, number>();
  for (const divisionId of uniqueDivisionIds) {
    const { data: seatsLeft } = await admin.rpc("division_seats_left", {
      p_division_id: divisionId,
    });
    seatsByDivision.set(
      divisionId,
      typeof seatsLeft === "number" ? seatsLeft : 0
    );
  }

  // 3. Resolve existing logged-in parent OR create a new parent account (`role = 'parent'` only!)
  const userCtx = await getCurrentUserContext();
  let parentUserId: string | null = null;
  let createdParentAuthUserId: string | null = null;

  if (userCtx.user && userCtx.role === "parent") {
    parentUserId = userCtx.user.id;
    await admin
      .from("profiles")
      .update({
        full_name: parent.fullName,
        phone: parent.phone,
      })
      .eq("id", parentUserId);
  } else {
    const { data: createdParent, error: parentCreateError } =
      await admin.auth.admin.createUser({
        email: parent.email,
        password: parent.password,
        email_confirm: false,
        user_metadata: {
          full_name: parent.fullName,
          phone: parent.phone,
        },
      });

    if (parentCreateError || !createdParent.user) {
      if (parentCreateError) {
        logRegistrationError("parent_create_user", parentCreateError);
      }
      return NextResponse.json(
        {
          ok: false,
          error:
            "We couldn't create the parent account. If you already registered with this email, please sign in first.",
          fieldErrors: {
            "parent.email":
              "An account with this email may already exist. Try signing in first.",
          },
        },
        { status: 409 }
      );
    }

    parentUserId = createdParent.user.id;
    createdParentAuthUserId = createdParent.user.id;

    // Ensure profile row exists with strict role = 'parent'
    await admin.from("profiles").upsert(
      {
        id: parentUserId,
        role: "parent",
        full_name: parent.fullName,
        email: parent.email,
        phone: parent.phone,
      },
      { onConflict: "id" }
    );
  }

  // 4. Create each student auth user + profile + student + emergency contact + consents
  const createdStudentAuthIds: string[] = [];
  const createdStudentIds: string[] = [];
  const results: RegisteredChildResult[] = [];
  const nowIso = new Date().toISOString();

  async function rollbackPartial(): Promise<void> {
    if (createdStudentIds.length > 0) {
      await admin?.from("students").delete().in("id", createdStudentIds);
    }
    for (const authId of createdStudentAuthIds) {
      await admin?.auth.admin.deleteUser(authId);
    }
    if (createdParentAuthUserId) {
      await admin?.auth.admin.deleteUser(createdParentAuthUserId);
    }
  }

  try {
    for (const child of children) {
      const internalEmail = studentUsernameToInternalEmail(child.username);
      const studentFullName = `${child.firstName} ${child.lastName}`.trim();

      const { data: createdChildAuth, error: childAuthError } =
        await admin.auth.admin.createUser({
          email: internalEmail,
          password: child.password,
          email_confirm: true,
          user_metadata: {
            full_name: studentFullName,
            skip_profile_trigger: "true",
          },
        });

      if (childAuthError || !createdChildAuth.user) {
        if (childAuthError) {
          logRegistrationError("student_create_user", childAuthError);
        }
        await rollbackPartial();
        return NextResponse.json(
          {
            ok: false,
            error:
              "We couldn't create the student login right now. Please pick a different username or try again.",
          },
          { status: 409 }
        );
      }

      const studentAuthId = createdChildAuth.user.id;
      createdStudentAuthIds.push(studentAuthId);

      const { error: studentProfileError } = await admin
        .from("profiles")
        .upsert(
          {
            id: studentAuthId,
            role: "student",
            full_name: studentFullName,
            email: internalEmail,
          },
          { onConflict: "id" }
        );

      if (studentProfileError) {
        logRegistrationError("student_profile_upsert", studentProfileError);
        await rollbackPartial();
        return NextResponse.json(
          {
            ok: false,
            error:
              "We couldn't complete student profile setup. Please try again shortly.",
          },
          { status: 500 }
        );
      }

      const remaining = seatsByDivision.get(child.divisionId) ?? 0;
      const status: "pending" | "waitlist" =
        remaining > 0 ? "pending" : "waitlist";
      if (remaining > 0) {
        seatsByDivision.set(child.divisionId, remaining - 1);
      }

      const { data: studentRow, error: studentInsertError } = await admin
        .from("students")
        .insert({
          camp_year: campYear,
          parent_id: parentUserId,
          auth_user_id: studentAuthId,
          username: child.username,
          first_name: child.firstName,
          last_name: child.lastName,
          grade: child.grade,
          birth_date: child.birthDate,
          school: child.school ? child.school : null,
          interests: child.interests ? child.interests : null,
          google_email: child.googleEmail ? child.googleEmail : null,
          division_id: child.divisionId,
          status,
          photo_consent: consents.photoRecording,
        })
        .select("id")
        .single();

      if (studentInsertError || !studentRow) {
        if (studentInsertError) {
          logRegistrationError("student_insert", studentInsertError);
        }
        await rollbackPartial();
        return NextResponse.json(
          {
            ok: false,
            error:
              "We couldn't save the student registration. Please try again shortly.",
          },
          { status: 500 }
        );
      }

      createdStudentIds.push(studentRow.id);

      const { error: emergencyError } = await admin
        .from("emergency_contacts")
        .insert({
          student_id: studentRow.id,
          name: emergencyContact.name,
          phone: emergencyContact.phone,
        });

      if (emergencyError) {
        logRegistrationError("emergency_contact_insert", emergencyError);
        await rollbackPartial();
        return NextResponse.json(
          {
            ok: false,
            error:
              "We couldn't save the emergency contact details. Please try again.",
          },
          { status: 500 }
        );
      }

      const { error: consentsError } = await admin.from("consents").insert([
        {
          student_id: studentRow.id,
          parent_id: parentUserId,
          consent_type: "parental_registration",
          accepted: consents.parentalRegistration,
          accepted_at: nowIso,
          policy_version: CONSENT_POLICY_VERSION,
        },
        {
          student_id: studentRow.id,
          parent_id: parentUserId,
          consent_type: "photo_recording",
          accepted: consents.photoRecording,
          accepted_at: nowIso,
          policy_version: CONSENT_POLICY_VERSION,
        },
        {
          student_id: studentRow.id,
          parent_id: parentUserId,
          consent_type: "code_of_conduct",
          accepted: consents.codeOfConduct,
          accepted_at: nowIso,
          policy_version: CONSENT_POLICY_VERSION,
        },
      ]);

      if (consentsError) {
        logRegistrationError("consents_insert", consentsError);
        await rollbackPartial();
        return NextResponse.json(
          {
            ok: false,
            error:
              "We couldn't record parental consent timestamps. Please try again.",
          },
          { status: 500 }
        );
      }

      results.push({
        firstName: child.firstName,
        username: child.username,
        divisionId: child.divisionId,
        status,
      });
    }
  } catch (err) {
    logRegistrationError("unexpected", {
      name: err instanceof Error ? err.name : "unknown",
      message: err instanceof Error ? err.message : "",
    });
    await rollbackPartial();
    return NextResponse.json(
      {
        ok: false,
        error:
          "Something went wrong while saving your registration. Please try again.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      mode: "live",
      message:
        "Mission submitted! Our staff team will review your registration and email you once approved.",
      results,
    },
    { status: 201 }
  );
}
