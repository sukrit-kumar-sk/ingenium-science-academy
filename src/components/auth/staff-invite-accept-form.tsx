"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, Link2Off, ShieldCheck } from "lucide-react";
import { Button, Field, Input, toast } from "@/components/ui";
import {
  staffInviteAcceptSchema,
  type StaffInviteAcceptInput,
} from "@/lib/validation";
import { PasswordInput } from "./password-input";

interface StaffInviteApiResponse {
  ok: boolean;
  redirectTo?: string;
  error?: string;
  fieldErrors?: {
    token?: string;
    fullName?: string;
    password?: string;
    confirmPassword?: string;
  };
}

export function StaffInviteAcceptForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") ?? "").trim();
  const hasValidLookingToken = token.length >= 16;

  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<StaffInviteAcceptInput>({
    resolver: zodResolver(staffInviteAcceptSchema),
    defaultValues: {
      token,
      fullName: "",
      password: "",
      confirmPassword: "",
    },
  });

  if (!hasValidLookingToken) {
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
          Staff accounts at Ingenium Science Academy are invite-only. Please
          open the full invitation link from your email or ask a staff organizer
          to send a fresh link.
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

  const onSubmit = async (values: StaffInviteAcceptInput) => {
    setFormError(null);
    try {
      const res = await fetch("/api/auth/staff-invite/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, token }),
      });
      const data = (await res.json()) as StaffInviteApiResponse;

      if (!res.ok || !data.ok) {
        if (data.fieldErrors?.fullName) {
          form.setError("fullName", { message: data.fieldErrors.fullName });
        }
        if (data.fieldErrors?.password) {
          form.setError("password", { message: data.fieldErrors.password });
        }
        if (data.fieldErrors?.confirmPassword) {
          form.setError("confirmPassword", {
            message: data.fieldErrors.confirmPassword,
          });
        }
        setFormError(
          data.error ??
            "We couldn't accept this staff invite. It may have expired or already been used."
        );
        return;
      }

      toast.success("Welcome to the Ingenium Staff Team!");
      router.push(data.redirectTo ?? "/staff");
      router.refresh();
    } catch {
      setFormError(
        "We couldn't reach Mission Control right now. Please try again."
      );
    }
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <input type="hidden" {...form.register("token")} value={token} />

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
        id="invite-fullname"
        label="Your Full Name"
        required
        error={form.formState.errors.fullName?.message}
      >
        <Input
          id="invite-fullname"
          type="text"
          autoComplete="name"
          placeholder="Maya Chen"
          error={Boolean(form.formState.errors.fullName)}
          aria-invalid={Boolean(form.formState.errors.fullName)}
          {...form.register("fullName")}
        />
      </Field>

      <Field
        id="invite-password"
        label="Set Staff Password"
        required
        hint="At least 8 characters, including one letter and one number."
        error={form.formState.errors.password?.message}
      >
        <PasswordInput
          id="invite-password"
          autoComplete="new-password"
          placeholder="Choose a strong password"
          error={Boolean(form.formState.errors.password)}
          aria-invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
      </Field>

      <Field
        id="invite-confirm-password"
        label="Confirm Password"
        required
        error={form.formState.errors.confirmPassword?.message}
      >
        <PasswordInput
          id="invite-confirm-password"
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
        leadingIcon={<ShieldCheck className="size-4" aria-hidden="true" />}
        className="mt-1 w-full"
      >
        Accept Invite &amp; Join Staff
      </Button>
    </form>
  );
}
