"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { Button, Field, toast } from "@/components/ui";
import { updatePasswordAction } from "@/lib/auth/actions";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validation";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [updatedDest, setUpdatedDest] = useState<string | null>(null);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setFormError(null);
    const result = await updatePasswordAction(values);

    if (!result.ok) {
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

    toast.success("Password updated!");
    const dest = result.redirectTo ?? "/login?tab=parent";
    setUpdatedDest(dest);
    router.refresh();
  };

  if (updatedDest) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <span
          aria-hidden="true"
          className="inline-flex size-16 items-center justify-center rounded-2xl border border-success/35 bg-success/15 text-success"
        >
          <CheckCircle2 className="size-8" strokeWidth={1.75} />
        </span>

        <h2 className="type-h3 mt-5 text-ink-50">Password updated!</h2>
        <p className="type-small mt-2.5 max-w-sm text-ink-300">
          Your new password is active and ready to use.
        </p>

        <Button variant="primary" size="md" className="mt-7 w-full" asChild>
          <Link href={updatedDest}>Continue to Dashboard</Link>
        </Button>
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
        id="reset-password"
        label="New Password"
        required
        hint="At least 8 characters, including one letter and one number."
        error={form.formState.errors.password?.message}
      >
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          placeholder="Enter a new strong password"
          error={Boolean(form.formState.errors.password)}
          aria-invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
      </Field>

      <Field
        id="reset-confirm-password"
        label="Confirm New Password"
        required
        error={form.formState.errors.confirmPassword?.message}
      >
        <PasswordInput
          id="reset-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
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
        leadingIcon={<KeyRound className="size-4" aria-hidden="true" />}
        className="w-full"
      >
        Save New Password
      </Button>

      <p className="text-center text-sm text-ink-300">
        Need a fresh link?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-cyan-400 transition-colors hover:text-ink-50 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        >
          Request another reset email
        </Link>
      </p>
    </form>
  );
}
