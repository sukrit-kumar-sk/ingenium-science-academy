import type { Metadata } from "next";
import { AuthSplitShell, SignUpForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Create Parent Account",
  description:
    "Create an Ingenium Science Academy parent account to register your young scientist.",
  openGraph: {
    title: "Create Parent Account | Ingenium Science Academy",
    description:
      "Sign up as a parent or guardian to register your child for Ingenium Science Academy.",
  },
};

export default function SignUpPage() {
  return (
    <AuthSplitShell
      eyebrow="Parent Registration"
      title="Create your parent account."
      subtitle="Set up your family login first — you'll register your children and pick their camp divisions right after verifying your email."
    >
      <SignUpForm />
    </AuthSplitShell>
  );
}
