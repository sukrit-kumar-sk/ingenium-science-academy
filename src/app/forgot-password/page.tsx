import type { Metadata } from "next";
import { AuthSplitShell, ForgotPasswordForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Forgot Password",
  description:
    "Request a password reset link for your Ingenium Science Academy parent or staff account.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitShell
      eyebrow="Account Recovery"
      title="Reset your password."
      subtitle="Enter the email on your parent or staff account and we'll send a secure reset link."
    >
      <ForgotPasswordForm />
    </AuthSplitShell>
  );
}
