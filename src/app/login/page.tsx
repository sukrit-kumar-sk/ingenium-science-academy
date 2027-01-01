import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSplitShell, LoginTabs } from "@/components/auth";
import { AtomSpinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Log In",
  description:
    "Log in to Ingenium Science Academy as a student, parent, or staff member.",
  openGraph: {
    title: "Log In | Ingenium Science Academy",
    description:
      "Sign in to your student Mission Control, Parent Portal, or Staff Console.",
  },
};

export default function LoginPage() {
  return (
    <AuthSplitShell
      eyebrow="Mission Access"
      title="Welcome back, explorer."
      subtitle="Choose Student or Parent / Staff below to enter your portal."
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <AtomSpinner size="lg" label="Loading sign-in form" />
          </div>
        }
      >
        <LoginTabs />
      </Suspense>
    </AuthSplitShell>
  );
}
