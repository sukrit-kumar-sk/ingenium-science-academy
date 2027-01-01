import { NextResponse, type NextRequest } from "next/server";
import {
  checkSlidingWindowRateLimit,
  extractClientIp,
} from "@/lib/auth/rate-limit";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { uploadUrlRequestSchema } from "@/lib/validation";

const UPLOAD_RATE_LIMIT = 20;
const UPLOAD_RATE_WINDOW_MS = 15 * 60 * 1000;

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");
  return cleaned.slice(0, 80) || "mission-upload";
}

/**
 * POST /api/homework/upload-url
 * Validates file MIME type (`image/jpeg`, `image/png`, `image/webp`,
 * `application/pdf`) and size (`<= 10 MB`), verifies approved student auth in
 * live mode, and generates a short-lived signed upload URL scoped strictly to
 * `${student.id}/${assignmentId}/...` inside the private `homework-uploads`
 * bucket (agents.md §4).
 */
export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkSlidingWindowRateLimit(
    "homework-upload-url",
    clientIp,
    UPLOAD_RATE_LIMIT,
    UPLOAD_RATE_WINDOW_MS
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many upload requests. Please wait a minute and try again.",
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
      { ok: false, error: "Invalid upload request." },
      { status: 400 }
    );
  }

  const parsed = uploadUrlRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ??
          "Please pick a JPG, PNG, WebP image, or PDF up to 10 MB.",
      },
      { status: 400 }
    );
  }

  const safeName = sanitizeFileName(parsed.data.fileName);
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    return NextResponse.json(
      {
        ok: true,
        mode: "preview",
        filePath: `preview-student/${parsed.data.assignmentId}/${safeName}`,
        signedUrl: null,
        token: null,
        message: "File validated for upload (preview mode).",
      },
      { status: 200 }
    );
  }

  if (!ctx.user) {
    return NextResponse.json(
      { ok: false, error: "Please sign in to upload homework." },
      { status: 401 }
    );
  }

  if (ctx.role !== "student" || !ctx.isApprovedStudent || !ctx.student) {
    return NextResponse.json(
      {
        ok: false,
        error: "Only approved students can upload homework attachments.",
      },
      { status: 403 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Storage service unavailable." },
      { status: 503 }
    );
  }

  const filePath = `${ctx.student.id}/${parsed.data.assignmentId}/${Date.now()}-${safeName}`;

  const { data, error } = await supabase.storage
    .from("homework-uploads")
    .createSignedUploadUrl(filePath);

  if (error || !data) {
    return NextResponse.json(
      {
        ok: false,
        error: "Could not prepare upload right now. Please try again.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      mode: "live",
      filePath,
      signedUrl: data.signedUrl,
      token: data.token,
    },
    { status: 200 }
  );
}
