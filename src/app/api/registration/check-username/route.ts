import { NextResponse, type NextRequest } from "next/server";
import {
  checkSlidingWindowRateLimit,
  extractClientIp,
} from "@/lib/auth/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { studentUsernameSchema } from "@/lib/validation";

const USERNAME_CHECK_LIMIT = 30;
const USERNAME_CHECK_WINDOW_MS = 60 * 1000; // 1 minute

function sanitizeErrorMessage(message: string | undefined): string {
  if (!message) return "";
  return message
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .slice(0, 200);
}

/**
 * GET /api/registration/check-username?username=...
 * Live debounced availability check for student usernames during registration.
 * Strictly returns availability + validation status with ZERO student PII.
 */
export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkSlidingWindowRateLimit(
    "registration-check-username",
    clientIp,
    USERNAME_CHECK_LIMIT,
    USERNAME_CHECK_WINDOW_MS
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        available: false,
        valid: false,
        error: "Too many username checks. Please pause a moment and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const rawUsername = request.nextUrl.searchParams.get("username") ?? "";
  const parsed = studentUsernameSchema.safeParse(rawUsername);

  if (!parsed.success) {
    return NextResponse.json(
      {
        available: false,
        valid: false,
        error:
          parsed.error.issues[0]?.message ??
          "Please choose a valid username (3–30 letters, numbers, dots, dashes, or underscores).",
      },
      { status: 400 }
    );
  }

  const normalizedUsername = parsed.data;
  const admin = createAdminSupabaseClient();

  if (!admin) {
    return NextResponse.json(
      {
        available: true,
        valid: true,
        username: normalizedUsername,
        mode: "preview",
      },
      { status: 200 }
    );
  }

  try {
    const { data, error } = await admin
      .from("students")
      .select("id")
      .eq("username", normalizedUsername)
      .maybeSingle();

    if (error) {
      console.error("[api/registration/check-username] query failed", {
        code: error.code ?? null,
        message: sanitizeErrorMessage(error.message),
      });
      return NextResponse.json(
        {
          available: false,
          valid: true,
          error:
            "We couldn't check username availability right now. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        available: !data,
        valid: true,
        username: normalizedUsername,
        mode: "live",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/registration/check-username] unexpected error", {
      name: err instanceof Error ? err.name : "unknown",
      message: err instanceof Error ? sanitizeErrorMessage(err.message) : "",
    });
    return NextResponse.json(
      {
        available: false,
        valid: true,
        error:
          "We couldn't check username availability right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
