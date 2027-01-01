import { NextResponse, type NextRequest } from "next/server";
import { studentUsernameToInternalEmail } from "@/lib/auth/constants";
import {
  checkStudentLoginRateLimit,
  clearStudentLoginFailures,
  extractClientIp,
  recordStudentLoginFailure,
} from "@/lib/auth/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { studentLoginSchema } from "@/lib/validation";

/**
 * POST /api/auth/student-login
 * Authenticates a student by username + password. Maps the username to the
 * internal placeholder auth email strictly on the server and NEVER exposes
 * that internal email in responses or logs (PLAN.md §6, agents.md §4).
 */
export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Please enter your username and password to blast off.",
      },
      { status: 400 }
    );
  }

  const parsed = studentLoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        ok: false,
        error: "Please check your username and password.",
        fieldErrors: {
          username: flattened.username?.[0],
          password: flattened.password?.[0],
        },
      },
      { status: 400 }
    );
  }

  const { username, password } = parsed.data;
  const clientIp = extractClientIp(request.headers);

  const rateLimit = checkStudentLoginRateLimit(clientIp, username);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many tries! Wait a few minutes, or ask your parent to help reset your password.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Student sign-in isn't connected in this preview yet. Once Supabase is configured, you'll be able to log in right here!",
      },
      { status: 503 }
    );
  }

  const internalEmail = studentUsernameToInternalEmail(username);
  const { data, error } = await supabase.auth.signInWithPassword({
    email: internalEmail,
    password,
  });

  if (error || !data.user) {
    recordStudentLoginFailure(clientIp, username);
    return NextResponse.json(
      {
        ok: false,
        error:
          "That username or password doesn't match. Try again or ask your parent to reset it.",
      },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile?.role !== "student") {
    await supabase.auth.signOut();
    recordStudentLoginFailure(clientIp, username);
    return NextResponse.json(
      {
        ok: false,
        error:
          "That account isn't a student login. Parents and staff can sign in on the Parent or Staff tab.",
      },
      { status: 403 }
    );
  }

  clearStudentLoginFailures(clientIp, username);

  const { data: student } = await supabase
    .from("students")
    .select("status")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();

  const redirectTo =
    student?.status === "approved" ? "/student" : "/pending-approval";

  return NextResponse.json(
    {
      ok: true,
      redirectTo,
    },
    { status: 200 }
  );
}
