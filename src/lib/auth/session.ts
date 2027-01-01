import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Profile, Student, UserRole } from "@/types";

export interface CurrentUserContext {
  configured: boolean;
  user: User | null;
  profile: Profile | null;
  student: Student | null;
  role: UserRole | null;
  isApprovedStudent: boolean;
}

/**
 * Resolves the verified authenticated user, `profiles` row, and (if student)
 * `students` row on the server.
 *
 * Always authenticates via `supabase.auth.getUser()` rather than trusting
 * unverified cookie session data (`getSession()`).
 */
export async function getCurrentUserContext(): Promise<CurrentUserContext> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      user: null,
      profile: null,
      student: null,
      role: null,
      isApprovedStudent: false,
    };
  }

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        configured: true,
        user: null,
        profile: null,
        student: null,
        role: null,
        isApprovedStudent: false,
      };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const role: UserRole | null = profile?.role ?? null;
    let student: Student | null = null;

    if (role === "student") {
      const { data: studentRow } = await supabase
        .from("students")
        .select("*")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      student = studentRow ?? null;
    }

    return {
      configured: true,
      user,
      profile: profile ?? null,
      student,
      role,
      isApprovedStudent: role === "student" && student?.status === "approved",
    };
  } catch {
    return {
      configured: true,
      user: null,
      profile: null,
      student: null,
      role: null,
      isApprovedStudent: false,
    };
  }
}
