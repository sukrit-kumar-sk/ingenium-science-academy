import { NextResponse, type NextRequest } from "next/server";
import {
  getDashboardPathForRole,
  sanitizeNextPath,
} from "@/lib/auth/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * GET /auth/callback
 * Exchanges Supabase Auth PKCE `code` for an SSR session cookie (email
 * verification, OAuth sign-in, or password recovery) and redirects safely.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const type = searchParams.get("type");
  const rawNext = searchParams.get("next");

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    const setupUrl = new URL("/login", request.url);
    setupUrl.searchParams.set("notice", "setup-required");
    return NextResponse.redirect(setupUrl);
  }

  if (!code) {
    const errorUrl = new URL("/login", request.url);
    errorUrl.searchParams.set("error", "auth-callback-failed");
    return NextResponse.redirect(errorUrl);
  }

  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    const errorUrl = new URL("/login", request.url);
    errorUrl.searchParams.set("error", "auth-callback-failed");
    return NextResponse.redirect(errorUrl);
  }

  if (type === "recovery") {
    return NextResponse.redirect(new URL("/reset-password", request.url));
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const errorUrl = new URL("/login", request.url);
    errorUrl.searchParams.set("error", "auth-callback-failed");
    return NextResponse.redirect(errorUrl);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "parent";
  let isApprovedStudent = false;

  if (role === "student") {
    const { data: student } = await supabase
      .from("students")
      .select("status")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    isApprovedStudent = student?.status === "approved";
  }

  const roleDefault = getDashboardPathForRole(role, isApprovedStudent);
  const safeNext = rawNext
    ? sanitizeNextPath(rawNext, roleDefault)
    : roleDefault;

  // Prevent OAuth/email callback from bouncing users into a disallowed role area
  let destination = safeNext;
  if (destination.startsWith("/staff") && role !== "staff") {
    destination = roleDefault;
  } else if (destination.startsWith("/parent") && role !== "parent") {
    destination = roleDefault;
  } else if (
    destination.startsWith("/student") &&
    !(role === "student" && isApprovedStudent)
  ) {
    destination = roleDefault;
  }

  return NextResponse.redirect(new URL(destination, request.url));
}
