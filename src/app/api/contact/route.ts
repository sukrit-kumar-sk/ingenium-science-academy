import { NextResponse, type NextRequest } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase";
import { contactFormSchema } from "@/lib/validation";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

const requestLogByIp = new Map<string, number[]>();

function sanitizeErrorMessage(message: string | undefined): string {
  if (!message) return "";
  return message
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .slice(0, 200);
}

function getClientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

function checkRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  const existing = requestLogByIp.get(clientKey) ?? [];
  const recent = existing.filter((timestamp) => timestamp > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    requestLogByIp.set(clientKey, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  requestLogByIp.set(clientKey, recent);

  // Prevent unbounded in-memory map growth under heavy traffic
  if (requestLogByIp.size > 1000) {
    for (const [key, timestamps] of requestLogByIp.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        requestLogByIp.delete(key);
      } else {
        requestLogByIp.set(key, fresh);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * POST /api/contact
 * Validates public contact inquiries with Zod, filters honeypot spam, enforces
 * a per-IP sliding-window rate limit, and stores messages in `contact_messages`.
 * Never logs personal data (agents.md §4).
 */
export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request payload. Please try submitting again.",
      },
      { status: 400 }
    );
  }

  const parsed = contactFormSchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors: {
          name: flattened.name?.[0],
          email: flattened.email?.[0],
          subject: flattened.subject?.[0],
          message: flattened.message?.[0],
        },
      },
      { status: 400 }
    );
  }

  const { name, email, subject, message, website } = parsed.data;

  // Silent honeypot drop — avoids tipping off automated spam bots
  if (website && website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        message: "Thank you for reaching out! Our team will be in touch soon.",
      },
      { status: 200 }
    );
  }

  const clientKey = getClientKey(request);
  const rateLimit = checkRateLimit(clientKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "You have sent several messages recently. Please wait a few minutes before sending another.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: true,
        mode: "preview",
        message:
          "Message received in preview mode! Once Supabase is connected, inquiries will be saved directly to the staff inbox.",
      },
      { status: 201 }
    );
  }

  try {
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
      is_read: false,
      read_by: null,
    });

    if (error) {
      console.error("[api/contact] insert failed", {
        code: error.code ?? null,
        message: sanitizeErrorMessage(error.message),
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not save your message right now. Please try again shortly.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: "saved",
        message: "Message sent! Our student-led team will reply soon.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/contact] unexpected error", {
      name: err instanceof Error ? err.name : "unknown",
      message: err instanceof Error ? sanitizeErrorMessage(err.message) : "",
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not reach our inbox right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
