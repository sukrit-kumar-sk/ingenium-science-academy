"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, Mail, Send } from "lucide-react";
import { Button, Field, Input, toast } from "@/components/ui";
import { requestPasswordResetAction } from "@/lib/auth/actions";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validation";

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setFormError(null);
    const result = await requestPasswordResetAction(values);

    if (!result.ok) {
      if (result.fieldErrors?.email) {
        form.setError("email", { message: result.fieldErrors.email });
      }
      setFormError(result.error);
      return;
    }

    toast.success("Password reset request sent.");
    setSubmittedMessage(
      result.message ??
        "If an account exists for that email address, we've sent a password reset link."
    );
  };

  if (submittedMessage) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <span
          aria-hidden="true"
          className="inline-flex size-16 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/15 text-cyan-400"
        >
          <Mail className="size-8" strokeWidth={1.75} />
        </span>

        <h2 className="type-h3 mt-5 text-ink-50">Check your inbox</h2>
        <p className="type-small mt-2.5 max-w-sm text-ink-300">
          {submittedMessage}
        </p>

        <div className="mt-7 flex w-full flex-col gap-3">
          <Button variant="primary" size="md" className="w-full" asChild>
            <Link href="/login?tab=parent">Return to Sign In</Link>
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
        id="forgot-email"
        label="Parent or Staff Email Address"
        required
        hint="Students don't use email — parents can reset a child's password from the Parent Dashboard."
        error={form.formState.errors.email?.message}
      >
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={Boolean(form.formState.errors.email)}
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
      </Field>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={form.formState.isSubmitting}
        leadingIcon={<Send className="size-4" aria-hidden="true" />}
        className="w-full"
      >
        Send Reset Link
      </Button>

      <p className="text-center text-sm text-ink-300">
        Remembered your password?{" "}
        <Link
          href="/login?tab=parent"
          className="font-semibold text-cyan-400 transition-colors hover:text-ink-50 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        >
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}
