"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, MailCheck, UserPlus } from "lucide-react";
import { Button, Field, Input, toast } from "@/components/ui";
import { parentSignUpAction } from "@/lib/auth/actions";
import { parentSignUpSchema, type ParentSignUpInput } from "@/lib/validation";
import { PasswordInput } from "./password-input";

export function SignUpForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<ParentSignUpInput>({
    resolver: zodResolver(parentSignUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ParentSignUpInput) => {
    setFormError(null);
    const result = await parentSignUpAction(values);

    if (!result.ok) {
      if (result.fieldErrors?.fullName) {
        form.setError("fullName", { message: result.fieldErrors.fullName });
      }
      if (result.fieldErrors?.email) {
        form.setError("email", { message: result.fieldErrors.email });
      }
      if (result.fieldErrors?.password) {
        form.setError("password", { message: result.fieldErrors.password });
      }
      if (result.fieldErrors?.confirmPassword) {
        form.setError("confirmPassword", {
          message: result.fieldErrors.confirmPassword,
        });
      }
      setFormError(result.error);
      return;
    }

    toast.success("Verification email sent!");
    setSuccessMessage(
      result.message ??
        "Check your email to verify your account and start registering your young scientist."
    );
  };

  if (successMessage) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <span
          aria-hidden="true"
          className="inline-flex size-16 items-center justify-center rounded-2xl border border-success/35 bg-success/15 text-success shadow-[0_0_24px_rgba(52,211,153,0.22)]"
        >
          <MailCheck className="size-8" strokeWidth={1.75} />
        </span>

        <h2 className="type-h3 mt-5 text-ink-50">
          Check your email to verify your account!
        </h2>
        <p className="type-small mt-2.5 max-w-sm text-ink-300">
          {successMessage}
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

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/12 p-3.5 text-sm text-ink-50"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      )}

      <Field
        id="signup-fullname"
        label="Parent / Guardian Full Name"
        required
        error={form.formState.errors.fullName?.message}
      >
        <Input
          id="signup-fullname"
          type="text"
          autoComplete="name"
          placeholder="Jordan Patel"
          error={Boolean(form.formState.errors.fullName)}
          aria-invalid={Boolean(form.formState.errors.fullName)}
          {...form.register("fullName")}
        />
      </Field>

      <Field
        id="signup-email"
        label="Email Address"
        required
        hint="We'll send a quick verification link and camp approval updates here."
        error={form.formState.errors.email?.message}
      >
        <Input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="parent@example.com"
          error={Boolean(form.formState.errors.email)}
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
      </Field>

      <Field
        id="signup-password"
        label="Create Password"
        required
        hint="At least 8 characters, including one letter and one number."
        error={form.formState.errors.password?.message}
      >
        <PasswordInput
          id="signup-password"
          autoComplete="new-password"
          placeholder="Choose a strong password"
          error={Boolean(form.formState.errors.password)}
          aria-invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
      </Field>

      <Field
        id="signup-confirm-password"
        label="Confirm Password"
        required
        error={form.formState.errors.confirmPassword?.message}
      >
        <PasswordInput
          id="signup-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={Boolean(form.formState.errors.confirmPassword)}
          aria-invalid={Boolean(form.formState.errors.confirmPassword)}
          {...form.register("confirmPassword")}
        />
      </Field>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={form.formState.isSubmitting}
        leadingIcon={<UserPlus className="size-4" aria-hidden="true" />}
        className="mt-1 w-full"
      >
        Create Parent Account
      </Button>

      <p className="text-center text-sm text-ink-300">
        Already have an account?{" "}
        <Link
          href="/login?tab=parent"
          className="font-semibold text-cyan-400 transition-colors hover:text-ink-50 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
