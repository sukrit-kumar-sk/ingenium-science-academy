import type { Metadata } from "next";
import { AuthSplitShell, ResetPasswordForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Set New Password",
  description:
    "Choose a new password for your Ingenium Science Academy account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthSplitShell
      eyebrow="Account Recovery"
      title="Choose a new password."
      subtitle="Pick a strong new password to get right back into your Ingenium portal."
    >
      <ResetPasswordForm />
    </AuthSplitShell>
  );
}
