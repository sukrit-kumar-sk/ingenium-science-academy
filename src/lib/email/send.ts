import { Resend } from "resend";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { RenderedEmail } from "./templates";

export type EmailTemplateKey =
  | "registration_received"
  | "registration_approved"
  | "registration_waitlisted"
  | "camp_starts_monday"
  | "announcement"
  | "contact_notification";

export interface SendCampEmailParams {
  templateKey: EmailTemplateKey;
  to: string;
  email: RenderedEmail;
  replyTo?: string;
}

export interface SendCampEmailResult {
  ok: boolean;
  mode: "live" | "preview";
  status: "sent" | "skipped" | "failed";
  providerMessageId?: string | null;
  error?: string;
}

function getConfiguredResendKey(): string | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || key === "re_your_resend_api_key" || key.includes("your_resend")) {
    return null;
  }
  return key;
}

function getFromAddress(): string {
  const configured = process.env.RESEND_FROM_EMAIL?.trim();
  if (configured) return configured;
  return "Ingenium Science Academy <onboarding@resend.dev>";
}

function resolveRecipient(intendedTo: string): string {
  if (process.env.NODE_ENV !== "production") {
    const devOverride = process.env.EMAIL_DEV_OVERRIDE?.trim();
    if (devOverride) {
      return devOverride;
    }
  }
  return intendedTo.trim();
}

async function logEmailMetadata(params: {
  templateKey: EmailTemplateKey;
  recipientEmail: string;
  subject: string;
  status: "sent" | "skipped" | "failed";
  providerMessageId?: string | null;
  errorMessage?: string | null;
}): Promise<void> {
  try {
    const admin = createAdminSupabaseClient();
    if (!admin) return;
    await admin.from("email_logs").insert({
      template_key: params.templateKey,
      recipient_email: params.recipientEmail,
      subject: params.subject,
      status: params.status,
      provider_message_id: params.providerMessageId ?? null,
      error_message: params.errorMessage ?? null,
    });
  } catch {
    // Logging failure should never break primary app flows or log PII to console
  }
}

/**
 * Server-only transactional email sender powered by Resend.
 * - Supports `EMAIL_DEV_OVERRIDE` in non-production so dev tests only hit a safe inbox.
 * - Gracefully skips with `{ ok: true, mode: "preview", status: "skipped" }` when
 *   `RESEND_API_KEY` is unconfigured.
 * - Records delivery metadata into `email_logs` (staff-only RLS).
 * - NEVER logs recipient emails, message bodies, or API keys to console.
 */
export async function sendCampEmail(
  params: SendCampEmailParams
): Promise<SendCampEmailResult> {
  if (typeof window !== "undefined") {
    throw new Error("sendCampEmail() cannot be called from browser code.");
  }

  const recipient = resolveRecipient(params.to);
  const apiKey = getConfiguredResendKey();

  if (!apiKey) {
    await logEmailMetadata({
      templateKey: params.templateKey,
      recipientEmail: recipient,
      subject: params.email.subject,
      status: "skipped",
      errorMessage: "RESEND_API_KEY not configured",
    });

    return {
      ok: true,
      mode: "preview",
      status: "skipped",
      providerMessageId: null,
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: getFromAddress(),
      to: [recipient],
      subject: params.email.subject,
      html: params.email.html,
      text: params.email.text,
      replyTo: params.replyTo,
    });

    if (error) {
      await logEmailMetadata({
        templateKey: params.templateKey,
        recipientEmail: recipient,
        subject: params.email.subject,
        status: "failed",
        errorMessage: error.message.slice(0, 300),
      });

      return {
        ok: false,
        mode: "live",
        status: "failed",
        error: "Email provider returned an error.",
      };
    }

    const providerMessageId = data?.id ?? null;

    await logEmailMetadata({
      templateKey: params.templateKey,
      recipientEmail: recipient,
      subject: params.email.subject,
      status: "sent",
      providerMessageId,
    });

    return {
      ok: true,
      mode: "live",
      status: "sent",
      providerMessageId,
    };
  } catch {
    await logEmailMetadata({
      templateKey: params.templateKey,
      recipientEmail: recipient,
      subject: params.email.subject,
      status: "failed",
      errorMessage: "Unexpected transport failure",
    });

    return {
      ok: false,
      mode: "live",
      status: "failed",
      error: "Could not deliver email right now.",
    };
  }
}
