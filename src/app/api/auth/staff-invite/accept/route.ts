import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  checkStaffInviteAcceptRateLimit,
  extractClientIp,
} from "@/lib/auth/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { staffInviteAcceptSchema } from "@/lib/validation";

/**
 * POST /api/auth/staff-invite/accept
 * Redeems a single-use SHA-256 hashed staff invite token, creates the auth
 * user (with `skip_profile_trigger: true`), upserts `profiles` with
 * `role = 'staff'`, marks `staff_invites.accepted_at`, and signs them in.
 * Never logs passwords, tokens, or emails (agents.md §4).
 */
export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request payload. Please submit the form again.",
      },
      { status: 400 }
    );
  }

  const parsed = staffInviteAcceptSchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors: {
          token: flattened.token?.[0],
          fullName: flattened.fullName?.[0],
          password: flattened.password?.[0],
          confirmPassword: flattened.confirmPassword?.[0],
        },
      },
      { status: 400 }
    );
  }

  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkStaffInviteAcceptRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many invite attempts right now. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const admin = createAdminSupabaseClient();
  const supabase = await createServerSupabaseClient();
  if (!admin || !supabase) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Staff onboarding isn't connected in this preview yet. Configure Supabase environment variables first.",
      },
      { status: 503 }
    );
  }

  const { token, fullName, password } = parsed.data;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const nowIso = new Date().toISOString();

  const { data: invite, error: inviteError } = await admin
    .from("staff_invites")
    .select("id, email, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .is("accepted_at", null)
    .gt("expires_at", nowIso)
    .maybeSingle();

  if (inviteError || !invite) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This staff invite link is invalid, already used, or expired. Ask an existing staff member for a fresh invite.",
      },
      { status: 400 }
    );
  }

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: invite.email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        skip_profile_trigger: "true",
      },
    });

  if (createError || !created.user) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't activate this staff account. An account with that email may already exist.",
      },
      { status: 400 }
    );
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: created.user.id,
      role: "staff",
      full_name: fullName,
      email: invite.email,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't finish setting up your staff profile. Please try again.",
      },
      { status: 500 }
    );
  }

  await admin
    .from("staff_invites")
    .update({ accepted_at: nowIso })
    .eq("id", invite.id);

  // Sign the newly activated staff member in so SSR cookies are set cleanly
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: invite.email,
    password,
  });

  return NextResponse.json(
    {
      ok: true,
      redirectTo: signInError ? "/login" : "/staff",
      message: "Welcome to the Ingenium Science Academy staff team!",
    },
    { status: 201 }
  );
}
