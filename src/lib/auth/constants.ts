import type { UserRole } from "@/types";

/**
 * Private placeholder domain used strictly on the server to map kid-friendly
 * student usernames to Supabase Auth email identities (PLAN.md §6).
 * NEVER expose this domain in Client Components or API JSON responses.
 */
export const STUDENT_INTERNAL_EMAIL_DOMAIN = "students.ingenium.internal";

export const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * Server-only helper mapping a normalized student username to its internal
 * placeholder auth email.
 */
export function studentUsernameToInternalEmail(username: string): string {
  if (typeof window !== "undefined") {
    throw new Error(
      "studentUsernameToInternalEmail() may only be called on the server."
    );
  }
  const normalized = username.trim().toLowerCase();
  return `${normalized}@${STUDENT_INTERNAL_EMAIL_DOMAIN}`;
}

/**
 * Returns the canonical dashboard path for an authenticated user role.
 */
export function getDashboardPathForRole(
  role: UserRole | null | undefined,
  isApprovedStudent = true
): string {
  if (role === "staff") return "/staff";
  if (role === "parent") return "/parent";
  if (role === "student") {
    return isApprovedStudent ? "/student" : "/pending-approval";
  }
  return "/login";
}

/**
 * Prevents open redirects by allowing only safe same-origin relative paths
 * beginning with a single `/`. Rejects `//evil.com`, protocol URLs, backslashes,
 * and control characters.
 */
export function sanitizeNextPath(
  rawPath: string | null | undefined,
  fallback = "/"
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\")) return fallback;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return fallback;

  try {
    const parsed = new URL(trimmed, "https://ingenium.local");
    if (parsed.origin !== "https://ingenium.local") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Returns the configured site origin without trailing slash.
 */
export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return DEFAULT_SITE_URL;
  return configured.replace(/\/+$/, "");
}
