"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, MessageSquareHeart, Send, Star } from "lucide-react";
import {
  Button,
  Checkbox,
  FeaturedCard,
  Field,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import { submitFeedbackSurveyAction } from "@/lib/parent";
import { feedbackSurveySchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface FeedbackSurveyCardProps {
  initialSubmitted: boolean;
  isCampFinished: boolean;
  isPreview: boolean;
  firstChildId: string | null;
}

const RATING_LABELS: Record<number, string> = {
  1: "Needs improvement",
  2: "Okay",
  3: "Good",
  4: "Great!",
  5: "Amazing!",
};

export function FeedbackSurveyCard({
  initialSubmitted,
  isCampFinished,
  isPreview,
  firstChildId,
}: FeedbackSurveyCardProps) {
  const [submitted, setSubmitted] = useState(initialSubmitted);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [favoritePart, setFavoritePart] = useState("");
  const [improvementSuggestion, setImprovementSuggestion] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [allowPublicTestimonial, setAllowPublicTestimonial] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isPending, startTransition] = useTransition();

  // Shown after Day 10, or previewable anytime in preview mode
  if (!isCampFinished && !isPreview && !submitted) {
    return null;
  }

  if (submitted) {
    return (
      <FeaturedCard className="p-6">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-success/35 bg-success/15 text-success">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <StatusBadge variant="approved">Survey Submitted</StatusBadge>
            <h2 className="font-heading text-lg font-bold text-ink-50">
              Thank you for sharing your feedback!
            </h2>
            <p className="text-sm text-ink-300">
              Your thoughts help our student-led team make Ingenium Science
              Academy even better for future young scientists.
            </p>
          </div>
        </div>
      </FeaturedCard>
    );
  }

  const activeStarValue = hoverRating ?? rating;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});

    const rawInput = {
      respondentRole: "parent" as const,
      studentId: firstChildId,
      rating,
      favoritePart,
      improvementSuggestion,
      testimonial,
      allowPublicTestimonial,
    };

    const parsed = feedbackSurveySchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Please check your survey responses and try again.");
      return;
    }

    startTransition(async () => {
      const res = await submitFeedbackSurveyAction(rawInput);
      if (!res.ok) {
        if (res.fieldErrors) setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }

      setSubmitted(true);
      toast.success(res.message);
    });
  };

  return (
    <FeaturedCard className="p-6 sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquareHeart
              className="size-5 text-gold-400"
              aria-hidden="true"
            />
            <p className="type-eyebrow">End-of-Camp Survey</p>
          </div>
          <h2 className="font-heading text-xl font-bold text-ink-50">
            How was your family&apos;s experience?
          </h2>
          <p className="max-w-2xl text-sm text-ink-300">
            Share a quick rating and any ideas for our team. This survey is
            completely optional.
          </p>
        </div>

        {isPreview && !isCampFinished && (
          <StatusBadge variant="info">Preview · Shown After Day 10</StatusBadge>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* 5-Star Interactive Rating */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-ink-50">
            Overall Rating <span className="text-gold-400">*</span>
          </p>
          <div
            role="radiogroup"
            aria-label="Overall camp rating"
            className="flex flex-wrap items-center gap-2"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= activeStarValue;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} out of 5 stars`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className={cn(
                    "inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                    filled
                      ? "border-gold-400/50 bg-gold-500/15 text-gold-400 shadow-[0_0_12px_rgba(245,185,53,0.2)]"
                      : "border-white/10 bg-space-900/60 text-ink-500 hover:border-cyan-400/40"
                  )}
                >
                  <Star
                    className={cn("size-5", filled && "fill-gold-400")}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
            <span className="ml-2 text-sm font-medium text-gold-400">
              {rating}/5 · {RATING_LABELS[rating]}
            </span>
          </div>
          {errors.rating && (
            <p className="text-sm text-danger">{errors.rating}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            id="survey-favorite"
            label="What did your child enjoy most?"
            hint="Optional"
            error={errors.favoritePart}
          >
            <Textarea
              id="survey-favorite"
              rows={3}
              value={favoritePart}
              onChange={(e) => setFavoritePart(e.target.value)}
              placeholder="e.g., Astronomy day, Google Classroom activities, interactive Q&A..."
              error={Boolean(errors.favoritePart)}
            />
          </Field>

          <Field
            id="survey-improve"
            label="Anything we could improve next year?"
            hint="Optional"
            error={errors.improvementSuggestion}
          >
            <Textarea
              id="survey-improve"
              rows={3}
              value={improvementSuggestion}
              onChange={(e) => setImprovementSuggestion(e.target.value)}
              placeholder="Session pacing, timing, topics you'd love to see..."
              error={Boolean(errors.improvementSuggestion)}
            />
          </Field>
        </div>

        <Field
          id="survey-testimonial"
          label="Short Testimonial (Optional)"
          hint="Only shared publicly if you check the permission box below (using first name or 'Parent' only)."
          error={errors.testimonial}
        >
          <Textarea
            id="survey-testimonial"
            rows={2}
            value={testimonial}
            onChange={(e) => setTestimonial(e.target.value)}
            placeholder="Share a quick quote for next year's families..."
            error={Boolean(errors.testimonial)}
          />
        </Field>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Checkbox
            id="survey-allow-public"
            checked={allowPublicTestimonial}
            onCheckedChange={(checked) =>
              setAllowPublicTestimonial(checked === true)
            }
            label="Permission to quote anonymously as a public testimonial"
            description="We never publish children's full names, photos, or emails."
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isPending}
            leadingIcon={<Send className="size-4" aria-hidden="true" />}
          >
            Submit Feedback
          </Button>
        </div>
      </form>
    </FeaturedCard>
  );
}
