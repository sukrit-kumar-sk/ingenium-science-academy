"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CheckCircle2, RotateCcw, Send } from "lucide-react";
import {
  Button,
  FeaturedCard,
  Field,
  GlassCard,
  Input,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import {
  contactFormSchema,
  type ContactFormInput,
  type ContactFormValues,
} from "@/lib/validation";

interface ContactApiResponse {
  ok?: boolean;
  mode?: "saved" | "preview";
  message?: string;
  error?: string;
  fieldErrors?: Partial<Record<keyof ContactFormValues, string>>;
}

export function ContactForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as ContactApiResponse;

      if (!response.ok || !payload.ok) {
        if (payload.fieldErrors) {
          for (const [fieldName, message] of Object.entries(
            payload.fieldErrors
          )) {
            if (message) {
              setError(fieldName as keyof ContactFormInput, {
                type: "server",
                message,
              });
            }
          }
        }

        const errorMessage =
          payload.error ||
          "We couldn't send your message right now. Please try again in a moment.";
        setServerError(errorMessage);
        toast.error(errorMessage);
        return;
      }

      const successMessage =
        payload.message ||
        "Message received! Our student-led team will get back to you soon.";
      setSubmittedNote(successMessage);
      toast.success("Message sent to Mission Control!");
      reset();
    } catch {
      const networkError =
        "We couldn't connect to Mission Control. Please check your internet connection and try again.";
      setServerError(networkError);
      toast.error(networkError);
    }
  };

  if (submittedNote) {
    return (
      <FeaturedCard className="h-full">
        <div className="flex flex-col items-start gap-5 py-4">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-success/35 bg-success/15 text-success shadow-[0_0_24px_rgba(52,211,153,0.25)]">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <StatusBadge variant="approved">Transmission Received</StatusBadge>
            <h2 className="type-h2 text-ink-50">Thanks for reaching out!</h2>
            <p className="max-w-prose text-base leading-relaxed text-ink-300">
              {submittedNote}
            </p>
          </div>

          <div className="w-full rounded-2xl border border-white/8 bg-space-900/60 p-4 text-sm text-ink-300">
            Our high school leadership team reviews messages regularly and
            typically replies within 1–2 days.
          </div>

          <Button
            variant="secondary"
            size="md"
            leadingIcon={<RotateCcw className="size-4" aria-hidden="true" />}
            onClick={() => {
              setSubmittedNote(null);
              setServerError(null);
            }}
          >
            Send another message
          </Button>
        </div>
      </FeaturedCard>
    );
  }

  return (
    <GlassCard className="p-6 sm:p-8">
      <div className="mb-6 space-y-1.5">
        <p className="type-eyebrow">Send a Message</p>
        <h2 className="type-h3 text-ink-50">Write to our camp team</h2>
        <p className="text-sm leading-relaxed text-ink-300">
          Questions about divisions, registration, accessibility, or
          volunteering? Fill out the form below and we&apos;ll reply by email.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {/* Hidden spam-protection honeypot field (never shown to human visitors) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field
            id="contact-name"
            label="Your Name"
            required
            error={errors.name?.message}
          >
            <Input
              id="contact-name"
              type="text"
              autoComplete="name"
              placeholder="e.g., Jordan Taylor"
              error={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              {...register("name")}
            />
          </Field>

          <Field
            id="contact-email"
            label="Email Address"
            required
            error={errors.email?.message}
          >
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "contact-email-error" : undefined
              }
              {...register("email")}
            />
          </Field>
        </div>

        <Field
          id="contact-subject"
          label="Subject"
          required
          error={errors.subject?.message}
        >
          <Input
            id="contact-subject"
            type="text"
            placeholder="e.g., Question about Upper Elementary division"
            error={Boolean(errors.subject)}
            aria-describedby={
              errors.subject ? "contact-subject-error" : undefined
            }
            {...register("subject")}
          />
        </Field>

        <Field
          id="contact-message"
          label="Message"
          required
          hint="Please avoid sharing sensitive personal details about a child in this public inquiry form."
          error={errors.message?.message}
        >
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="How can our team help your family?"
            error={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "contact-message-error" : "contact-message-hint"
            }
            {...register("message")}
          />
        </Field>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {serverError}
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-300">
            Protected by spam filtering &amp; rate limiting.
          </p>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSubmitting}
            leadingIcon={<Send className="size-4" aria-hidden="true" />}
          >
            {isSubmitting ? "Sending..." : "Send Message"}
          </Button>
        </div>
      </form>
    </GlassCard>
  );
}
