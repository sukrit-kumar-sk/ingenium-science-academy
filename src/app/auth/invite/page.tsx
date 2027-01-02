import { createHash } from "node:crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Link2Off } from "lucide-react";
import { AuthSplitShell, StaffInviteAcceptForm } from "@/components/auth";
import { AtomSpinner, Button } from "@/components/ui";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Accept Staff Invite",
  description:
    "Complete your invite-only staff onboarding for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

interface StaffInvitePageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

function InvalidInviteNotice() {
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <span
        aria-hidden="true"
        className="inline-flex size-16 items-center justify-center rounded-2xl border border-warning/35 bg-warning/15 text-warning"
      >
        <Link2Off className="size-8" strokeWidth={1.75} />
      </span>

      <h2 className="type-h3 mt-5 text-ink-50">
        Invite link missing or expired
      </h2>
      <p className="type-small mt-2.5 max-w-sm text-ink-300">
        Staff accounts at Ingenium Science Academy are invite-only. Please open
        the full invitation link from your email or ask a staff organizer to
        send a fresh link.
      </p>

      <div className="mt-7 flex w-full flex-col gap-3">
        <Button variant="primary" size="md" className="w-full" asChild>
          <Link href="/login?tab=parent">Go to Sign In</Link>
        </Button>
        <Button variant="ghost" size="sm" className="w-full" asChild>
          <Link href="/">Return to Home</Link>
        </Button>
      </div>
    </div>
  );
}

function sanitizeErrorMessage(message: string | undefined): string {
  if (!message) return "";
  return message
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .slice(0, 200);
}

async function StaffInviteGate({ searchParams }: StaffInvitePageProps) {
  const params = await searchParams;
  const rawToken = typeof params.token === "string" ? params.token.trim() : "";

  if (rawToken.length < 16) {
    return <InvalidInviteNotice />;
  }

  const admin = createAdminSupabaseClient();
  if (admin) {
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const nowIso = new Date().toISOString();

    const { data: invite, error } = await admin
      .from("staff_invites")
      .select("id")
      .eq("token_hash", tokenHash)
      .is("accepted_at", null)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (error) {
      console.error("[auth/invite] token lookup failed", {
        code: error.code ?? null,
        message: sanitizeErrorMessage(error.message),
      });
      return <InvalidInviteNotice />;
    }

    if (!invite) {
      return <InvalidInviteNotice />;
    }
  }

  return <StaffInviteAcceptForm />;
}

export default function StaffInvitePage({
  searchParams,
}: StaffInvitePageProps) {
  return (
    <AuthSplitShell
      eyebrow="Invite-Only Staff Onboarding"
      title="Join the Ingenium Staff Team."
      subtitle="Set your name and password below to activate your camp organizer account."
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <AtomSpinner size="lg" label="Checking staff invitation" />
          </div>
        }
      >
        <StaffInviteGate searchParams={searchParams} />
      </Suspense>
    </AuthSplitShell>
  );
}
