import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { isConfiguredSupabaseEnv } from "@/lib/supabase/browser";
import type { Database, UserRole } from "@/types";

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isRoleDashboardPath(pathname: string): boolean {
  return (
    matchesPrefix(pathname, "/student") ||
    matchesPrefix(pathname, "/parent") ||
    matchesPrefix(pathname, "/staff")
  );
}

function isPendingApprovalPath(pathname: string): boolean {
  return matchesPrefix(pathname, "/pending-approval");
}

function redirectWithCookies(
  targetUrl: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(targetUrl);
  for (const cookie of sourceResponse.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }
  return redirectResponse;
}

/**
 * Next.js 16 Proxy (route guard & Supabase SSR session refresher).
 * Protects `/student/*`, `/parent/*`, `/staff/*`, and `/pending-approval` by
 * verified user role and approval status while degrading safely before
 * Supabase env vars are configured.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const needsDashboardGuard = isRoleDashboardPath(pathname);
  const needsPendingGuard = isPendingApprovalPath(pathname);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const configured =
    isConfiguredSupabaseEnv(url) && isConfiguredSupabaseEnv(anonKey);

  if (!configured) {
    // In unconfigured preview mode, block bare role dashboard routes cleanly
    // while allowing explicit `?preview=1` inspection of fictional preview data
    // (never checked when Supabase IS configured).
    const isExplicitPreview =
      request.nextUrl.searchParams.get("preview") === "1";

    if (needsDashboardGuard && !isExplicitPreview) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("notice", "setup-required");
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!needsDashboardGuard && !needsPendingGuard) {
    return response;
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return redirectWithCookies(loginUrl, response);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role: UserRole | null = profile?.role ?? null;
  let isApprovedStudent = false;

  if (role === "student") {
    const { data: student } = await supabase
      .from("students")
      .select("status")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    isApprovedStudent = student?.status === "approved";
  }

  if (matchesPrefix(pathname, "/staff") && role !== "staff") {
    const dest = getDashboardPathForRole(role, isApprovedStudent);
    return redirectWithCookies(new URL(dest, request.url), response);
  }

  if (matchesPrefix(pathname, "/parent") && role !== "parent") {
    const dest = getDashboardPathForRole(role, isApprovedStudent);
    return redirectWithCookies(new URL(dest, request.url), response);
  }

  if (matchesPrefix(pathname, "/student")) {
    if (role !== "student") {
      const dest = getDashboardPathForRole(role, isApprovedStudent);
      return redirectWithCookies(new URL(dest, request.url), response);
    }
    if (!isApprovedStudent) {
      return redirectWithCookies(
        new URL("/pending-approval", request.url),
        response
      );
    }
  }

  if (needsPendingGuard) {
    if (role === "student" && isApprovedStudent) {
      return redirectWithCookies(new URL("/student", request.url), response);
    }
    if (role === "parent" || role === "staff") {
      const dest = getDashboardPathForRole(role, isApprovedStudent);
      return redirectWithCookies(new URL(dest, request.url), response);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
