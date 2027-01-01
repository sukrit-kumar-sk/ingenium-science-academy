import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSplitShell, StaffInviteAcceptForm } from "@/components/auth";
import { AtomSpinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Accept Staff Invite",
  description:
    "Complete your invite-only staff onboarding for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

export default function StaffInvitePage() {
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
        <StaffInviteAcceptForm />
      </Suspense>
    </AuthSplitShell>
  );
}
