"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  HelpCircle,
  Info,
  LogIn,
  Rocket,
  Shield,
  Sparkles,
} from "lucide-react";
import {
  Button,
  Field,
  FieldError,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@/components/ui";
import { parentSignInAction } from "@/lib/auth/actions";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import {
  parentSignInSchema,
  studentLoginSchema,
  type ParentSignInInput,
  type StudentLoginInput,
} from "@/lib/validation";
import { PasswordInput } from "./password-input";

interface StudentLoginApiResponse {
  ok: boolean;
  redirectTo?: string;
  error?: string;
  fieldErrors?: {
    username?: string;
    password?: string;
  };
}

function getNoticeConfig(notice: string | null, errorParam: string | null) {
  if (notice === "setup-required") {
    return {
      tone: "info" as const,
      title: "Preview mode — sign-in not connected yet",
      body: "Supabase environment variables aren't configured in this preview yet. You can still explore the public site and preview the login experience here.",
    };
  }
  if (notice === "session-expired") {
    return {
      tone: "warning" as const,
      title: "Your session timed out",
      body: "Please sign in again to continue safely.",
    };
  }
  if (errorParam === "auth-callback-failed") {
    return {
      tone: "danger" as const,
      title: "That sign-in link couldn't be completed",
      body: "Please try signing in again or request a fresh verification or password reset link.",
    };
  }
  return null;
}

/**
 * Dual-role Login Tabs (DESIGN.md §9.6):
 * - "I'm a Student" (kid-first: >=18px labels, username + password, 56px Blast Off CTA, parent reset hint)
 * - "I'm a Parent or Staff" (email + password, staff Google OAuth button, forgot password, parent sign-up link)
 */
export function LoginTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? undefined;
  const noticeParam = searchParams.get("notice");
  const errorParam = searchParams.get("error");
  const tabParam = searchParams.get("tab");
  const initialTab =
    tabParam === "student"
      ? "student"
      : tabParam === "parent" ||
          nextParam?.startsWith("/staff") ||
          nextParam?.startsWith("/parent")
        ? "parent"
        : "student";

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [studentFormError, setStudentFormError] = useState<string | null>(null);
  const [parentFormError, setParentFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const studentForm = useForm<StudentLoginInput>({
    resolver: zodResolver(studentLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const parentForm = useForm<ParentSignInInput>({
    resolver: zodResolver(parentSignInSchema),
    defaultValues: {
      email: "",
      password: "",
      next: nextParam,
    },
  });

  const notice = getNoticeConfig(noticeParam, errorParam);

  const onStudentSubmit = async (values: StudentLoginInput) => {
    setStudentFormError(null);
    try {
      const res = await fetch("/api/auth/student-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as StudentLoginApiResponse;

      if (!res.ok || !data.ok) {
        if (data.fieldErrors?.username) {
          studentForm.setError("username", {
            message: data.fieldErrors.username,
          });
        }
        if (data.fieldErrors?.password) {
          studentForm.setError("password", {
            message: data.fieldErrors.password,
          });
        }
        setStudentFormError(
          data.error ??
            "We couldn't sign you in right now. Check your username and password and try again."
        );
        return;
      }

      toast.success("Blast off! Launching Mission Control…");
      router.push(data.redirectTo ?? "/student");
      router.refresh();
    } catch {
      setStudentFormError(
        "We couldn't reach Mission Control right now. Please check your connection and try again."
      );
    }
  };

  const onParentSubmit = async (values: ParentSignInInput) => {
    setParentFormError(null);
    const result = await parentSignInAction({
      email: values.email,
      password: values.password,
      next: nextParam,
    });

    if (!result.ok) {
      if (result.fieldErrors?.email) {
        parentForm.setError("email", { message: result.fieldErrors.email });
      }
      if (result.fieldErrors?.password) {
        parentForm.setError("password", {
          message: result.fieldErrors.password,
        });
      }
      setParentFormError(result.error);
      return;
    }

    toast.success("Welcome back to Ingenium Science Academy!");
    router.push(result.redirectTo ?? "/parent");
    router.refresh();
  };

  const handleStaffGoogleSignIn = async () => {
    setParentFormError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      const msg =
        "Google sign-in for staff will work as soon as Supabase is connected.";
      setParentFormError(msg);
      toast.info(msg);
      return;
    }

    setGoogleLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/staff`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        setParentFormError(
          "We couldn't start Google sign-in right now. Please try email and password instead."
        );
        setGoogleLoading(false);
      }
    } catch {
      setParentFormError(
        "We couldn't start Google sign-in right now. Please try again."
      );
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {notice && (
        <div
          role="status"
          className={
            notice.tone === "danger"
              ? "flex items-start gap-3 rounded-xl border border-danger/35 bg-danger/10 p-3.5 text-sm text-ink-50"
              : notice.tone === "warning"
                ? "flex items-start gap-3 rounded-xl border border-warning/35 bg-warning/10 p-3.5 text-sm text-ink-50"
                : "flex items-start gap-3 rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3.5 text-sm text-ink-50"
          }
        >
          {notice.tone === "danger" ? (
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-danger"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="mt-0.5 size-4 shrink-0 text-cyan-400"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="font-heading text-sm font-semibold text-ink-50">
              {notice.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-300">
              {notice.body}
            </p>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="student" className="min-h-[44px] px-3 text-sm">
            I&apos;m a Student
          </TabsTrigger>
          <TabsTrigger value="parent" className="min-h-[44px] px-3 text-sm">
            I&apos;m a Parent or Staff
          </TabsTrigger>
        </TabsList>

        {/* STUDENT TAB — Kid-first (>=18px labels, 56px Blast Off button) */}
        <TabsContent value="student" className="mt-6">
          <form
            onSubmit={studentForm.handleSubmit(onStudentSubmit)}
            noValidate
            className="flex flex-col gap-5"
          >
            {studentFormError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/12 p-3.5 text-sm text-ink-50"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <span>{studentFormError}</span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="student-username"
                className="font-heading text-[18px] font-semibold text-ink-50"
              >
                Your Username
              </label>
              <Input
                id="student-username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="e.g. astro_maya"
                error={Boolean(studentForm.formState.errors.username)}
                aria-invalid={Boolean(studentForm.formState.errors.username)}
                className="h-14 text-[18px] placeholder:text-[16px]"
                {...studentForm.register("username")}
              />
              {studentForm.formState.errors.username ? (
                <FieldError>
                  {studentForm.formState.errors.username.message}
                </FieldError>
              ) : (
                <p className="text-sm text-ink-300">
                  No email needed — just the username your parent picked!
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="student-password"
                className="font-heading text-[18px] font-semibold text-ink-50"
              >
                Your Secret Password
              </label>
              <PasswordInput
                id="student-password"
                autoComplete="current-password"
                placeholder="Enter your password"
                kidFriendly
                error={Boolean(studentForm.formState.errors.password)}
                aria-invalid={Boolean(studentForm.formState.errors.password)}
                {...studentForm.register("password")}
              />
              {studentForm.formState.errors.password && (
                <FieldError>
                  {studentForm.formState.errors.password.message}
                </FieldError>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="student"
              loading={studentForm.formState.isSubmitting}
              leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
              className="mt-1 w-full"
            >
              Blast Off
            </Button>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-space-900/65 p-3.5 text-sm text-ink-300">
              <HelpCircle
                className="mt-0.5 size-4 shrink-0 text-cyan-400"
                aria-hidden="true"
              />
              <p>
                Forgot your password?{" "}
                <span className="text-ink-50">
                  Ask your parent to reset it from the Parent Dashboard.
                </span>
              </p>
            </div>
          </form>
        </TabsContent>

        {/* PARENT / STAFF TAB */}
        <TabsContent value="parent" className="mt-6">
          <form
            onSubmit={parentForm.handleSubmit(onParentSubmit)}
            noValidate
            className="flex flex-col gap-5"
          >
            {parentFormError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/12 p-3.5 text-sm text-ink-50"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <span>{parentFormError}</span>
              </div>
            )}

            <Field
              id="parent-email"
              label="Email Address"
              required
              error={parentForm.formState.errors.email?.message}
            >
              <Input
                id="parent-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                error={Boolean(parentForm.formState.errors.email)}
                aria-invalid={Boolean(parentForm.formState.errors.email)}
                {...parentForm.register("email")}
              />
            </Field>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="parent-password"
                  className="text-sm font-medium text-ink-50"
                >
                  Password <span className="text-gold-400">*</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-cyan-400 transition-colors hover:text-ink-50 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                id="parent-password"
                autoComplete="current-password"
                placeholder="Enter your password"
                error={Boolean(parentForm.formState.errors.password)}
                aria-invalid={Boolean(parentForm.formState.errors.password)}
                {...parentForm.register("password")}
              />
              {parentForm.formState.errors.password && (
                <FieldError>
                  {parentForm.formState.errors.password.message}
                </FieldError>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={parentForm.formState.isSubmitting}
              leadingIcon={<LogIn className="size-4" aria-hidden="true" />}
              className="w-full"
            >
              Sign In
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-white/10" />
              <span className="mx-3 shrink-0 text-xs font-medium tracking-[0.08em] text-ink-500 uppercase">
                Staff SSO
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <Button
              type="button"
              variant="secondary"
              size="md"
              loading={googleLoading}
              onClick={handleStaffGoogleSignIn}
              leadingIcon={<Shield className="size-4" aria-hidden="true" />}
              className="w-full"
            >
              Continue with Google (Staff)
            </Button>

            <p className="text-center text-sm text-ink-300">
              New parent registering a child?{" "}
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 font-semibold text-gold-400 transition-colors hover:text-gold-400/80 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>Create a parent account</span>
              </Link>
            </p>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
