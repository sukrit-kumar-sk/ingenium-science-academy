"use server";

import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  parentSignInSchema,
  parentSignUpSchema,
  resetPasswordSchema,
  staffCreateInviteSchema,
  type ForgotPasswordInput,
  type ParentSignInInput,
  type ParentSignUpInput,
  type ResetPasswordInput,
  type StaffCreateInviteInput,
} from "@/lib/validation";
import {
  getDashboardPathForRole,
  getSiteOrigin,
  sanitizeNextPath,
} from "./constants";
import {
  checkPasswordResetRateLimit,
  checkSlidingWindowRateLimit,
  extractClientIp,
} from "./rate-limit";
import { getCurrentUserContext } from "./session";

export type AuthActionResult<T = undefined> =
  | {
      ok: true;
      message?: string;
      redirectTo?: string;
      data?: T;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string | undefined>;
    };

const SETUP_REQUIRED_MESSAGE =
  "Account sign-in isn't connected in this preview yet. Once Supabase environment variables are configured, you'll be able to sign in right here.";

const PARENT_LOGIN_MAX_ATTEMPTS = 5;
const PARENT_LOGIN_IP_MAX_ATTEMPTS = 20;
const PARENT_LOGIN_WINDOW_MS = 15 * 60 * 1000;

function sanitizeAuthErrorMessage(message: string | undefined): string {
  if (!message) return "";
  return message
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .slice(0, 200);
}

function isAllowedNextForRole(
  path: string,
  role: "student" | "parent" | "staff",
  isApprovedStudent: boolean
): boolean {
  if (path.startsWith("/staff")) return role === "staff";
  if (path.startsWith("/parent")) return role === "parent";
  if (path.startsWith("/student"))
    return role === "student" && isApprovedStudent;
  if (path.startsWith("/pending-approval")) {
    return role === "student" && !isApprovedStudent;
  }
  return true;
}

/**
 * Signs in a Parent or Staff account using email + password.
 */
export async function parentSignInAction(
  input: ParentSignInInput
): Promise<AuthActionResult> {
  const parsed = parentSignInSchema.safeParse(input);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      error: "Please check your email and password and try again.",
      fieldErrors: {
        email: flattened.email?.[0],
        password: flattened.password?.[0],
      },
    };
  }

  const { email, password, next } = parsed.data;
  const requestHeaders = await headers();
  const clientIp = extractClientIp(requestHeaders);
  const emailHash = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex")
    .slice(0, 24);

  const accountLimit = checkSlidingWindowRateLimit(
    "parent-login",
    `${clientIp}:${emailHash}`,
    PARENT_LOGIN_MAX_ATTEMPTS,
    PARENT_LOGIN_WINDOW_MS
  );
  const ipLimit = checkSlidingWindowRateLimit(
    "parent-login-ip",
    clientIp,
    PARENT_LOGIN_IP_MAX_ATTEMPTS,
    PARENT_LOGIN_WINDOW_MS
  );

  if (!accountLimit.allowed || !ipLimit.allowed) {
    return {
      ok: false,
      error:
        "Too many sign-in attempts right now. Please wait a few minutes and try again.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error:
        "That email or password doesn't match. Please try again or reset your password.",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  const role = profile?.role ?? "parent";
  let isApprovedStudent = false;

  if (role === "student") {
    const { data: student } = await supabase
      .from("students")
      .select("status")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();
    isApprovedStudent = student?.status === "approved";
  }

  const defaultDest = getDashboardPathForRole(role, isApprovedStudent);
  const safeNext = next ? sanitizeNextPath(next, defaultDest) : defaultDest;
  const redirectTo = isAllowedNextForRole(safeNext, role, isApprovedStudent)
    ? safeNext
    : defaultDest;

  return {
    ok: true,
    redirectTo,
  };
}

/**
 * Creates a new Parent account with email verification.
 * Never accepts a `role` field from the client — the DB trigger enforces `'parent'`.
 */
export async function parentSignUpAction(
  input: ParentSignUpInput
): Promise<AuthActionResult> {
  const parsed = parentSignUpSchema.safeParse(input);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors: {
        fullName: flattened.fullName?.[0],
        email: flattened.email?.[0],
        password: flattened.password?.[0],
        confirmPassword: flattened.confirmPassword?.[0],
      },
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  const { fullName, email, password } = parsed.data;
  const origin = getSiteOrigin();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/parent`,
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    console.error("[auth/parentSignUpAction] signUp failed", {
      code: error.code ?? null,
      status: error.status ?? null,
      name: error.name ?? null,
      message: sanitizeAuthErrorMessage(error.message),
    });
    return {
      ok: false,
      error:
        "We couldn't create that account right now. If you already registered with this email, try signing in or resetting your password.",
    };
  }

  return {
    ok: true,
    message:
      "Check your email for a verification link to finish activating your parent account.",
  };
}

/**
 * Sends a password reset email for Parent/Staff accounts.
 * Rate-limited per IP and never discloses whether an email address exists.
 */
export async function requestPasswordResetAction(
  input: ForgotPasswordInput
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      error: "Please enter a valid email address.",
      fieldErrors: {
        email: flattened.email?.[0],
      },
    };
  }

  const requestHeaders = await headers();
  const clientIp = extractClientIp(requestHeaders);
  const rateLimit = checkPasswordResetRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return {
      ok: false,
      error:
        "Too many reset requests right now. Please wait a few minutes and try again.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  const origin = getSiteOrigin();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?type=recovery&next=/reset-password`,
  });

  // Always return the same neutral message to prevent email enumeration.
  return {
    ok: true,
    message:
      "If an account exists for that email address, we've sent a password reset link. Check your inbox and spam folder.",
  };
}

/**
 * Updates the password for the currently verified recovery/logged-in user.
 */
export async function updatePasswordAction(
  input: ResetPasswordInput
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      error: "Please choose a strong password and confirm it.",
      fieldErrors: {
        password: flattened.password?.[0],
        confirmPassword: flattened.confirmPassword?.[0],
      },
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      ok: false,
      error:
        "Your password reset link has expired. Please request a fresh reset link.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (updateError) {
    return {
      ok: false,
      error:
        "We couldn't update your password right now. Please try a different password or request a new link.",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const redirectTo = getDashboardPathForRole(profile?.role ?? "parent", true);

  return {
    ok: true,
    message: "Your password has been updated!",
    redirectTo,
  };
}

/**
 * Signs out the active user and redirects cleanly to `/login`.
 */
export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}

/**
 * Creates a single-use, 7-day staff onboarding invite.
 * Strictly requires an authenticated `staff` caller and stores only the
 * SHA-256 hash of the invite token in `staff_invites`.
 */
export async function staffCreateInviteAction(
  input: StaffCreateInviteInput
): Promise<AuthActionResult<{ inviteUrl: string; expiresAt: string }>> {
  const parsed = staffCreateInviteSchema.safeParse(input);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      error: "Please enter a valid email address for the staff invite.",
      fieldErrors: {
        email: flattened.email?.[0],
      },
    };
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  if (!ctx.user || ctx.role !== "staff") {
    return {
      ok: false,
      error: "Only staff members can create staff invitations.",
    };
  }

  const admin = createAdminSupabaseClient();
  const writer = admin ?? (await createServerSupabaseClient());
  if (!writer) {
    return { ok: false, error: SETUP_REQUIRED_MESSAGE };
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { error } = await writer.from("staff_invites").upsert(
    {
      email: parsed.data.email,
      invited_by: ctx.user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
      accepted_at: null,
    },
    { onConflict: "email" }
  );

  if (error) {
    return {
      ok: false,
      error: "We couldn't create the staff invitation right now.",
    };
  }

  const origin = getSiteOrigin();
  const inviteUrl = `${origin}/auth/invite?token=${encodeURIComponent(rawToken)}`;

  return {
    ok: true,
    message: "Staff invite created.",
    data: {
      inviteUrl,
      expiresAt,
    },
  };
}
