"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  MessageSquare,
  Rocket,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  Button,
  FeaturedCard,
  GlassCard,
  ProgressBar,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import {
  submitHomeworkAction,
  type StudentHomeworkMissionData,
} from "@/lib/homework";
import {
  HOMEWORK_ALLOWED_MIME_TYPES,
  HOMEWORK_MAX_FILE_BYTES,
} from "@/lib/validation";
import { cn } from "@/lib/utils";
import { BadgeCelebration, type CelebratedBadge } from "./badge-celebration";
import { StudentShell } from "./student-shell";
import { StudentSubjectIcon } from "./subject-icon";

export interface HomeworkMissionViewProps {
  data: StudentHomeworkMissionData;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function getStatusPill(
  status: StudentHomeworkMissionData["submission"]["status"]
) {
  if (status === "reviewed")
    return { variant: "approved" as const, label: "Reviewed" };
  if (status === "submitted")
    return { variant: "info" as const, label: "Submitted" };
  if (status === "draft")
    return { variant: "pending" as const, label: "In Progress" };
  return { variant: "pending" as const, label: "Not Started" };
}

/**
 * Kid-first Student Homework Mission Page (DESIGN.md §9.8 & J11):
 * - >=18px body copy, >=56px buttons & quiz tiles
 * - One-question-at-a-time interactive quiz with instant check/cross + explanation
 * - Large written answer box + drag-and-drop private upload zone
 * - Giant Submit Mission CTA triggering XP toast & BadgeCelebration
 * - Teacher feedback speech-bubble card once reviewed
 */
export function HomeworkMissionView({ data }: HomeworkMissionViewProps) {
  const { assignment, submission: initialSubmission, isPreview } = data;
  const previewQuery = isPreview ? "?preview=1" : "";

  const [status, setStatus] = useState(initialSubmission.status);
  const [answer, setAnswer] = useState(initialSubmission.answer);
  const [filePath, setFilePath] = useState<string | null>(
    initialSubmission.filePath
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(() =>
    initialSubmission.filePath
      ? (initialSubmission.filePath.split("/").pop() ?? "Attached work")
      : null
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // One-question-at-a-time quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >(() => {
    const map: Record<string, number> = {};
    for (const ans of initialSubmission.quizAnswers) {
      map[ans.questionId] = ans.selectedIndex;
    }
    return map;
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [celebrationBadge, setCelebrationBadge] =
    useState<CelebratedBadge | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isLocked = status === "reviewed";
  const quizQuestions = assignment.quiz;
  const currentQuestion = quizQuestions[quizIndex] ?? null;

  const answeredCount = quizQuestions.filter(
    (q) => selectedAnswers[q.id] !== undefined
  ).length;
  const correctCount = quizQuestions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isLocked) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    if (
      !HOMEWORK_ALLOWED_MIME_TYPES.includes(
        file.type as (typeof HOMEWORK_ALLOWED_MIME_TYPES)[number]
      )
    ) {
      setUploadError("Please upload a JPG, PNG, WebP photo, or a PDF file.");
      return;
    }
    if (file.size > HOMEWORK_MAX_FILE_BYTES) {
      setUploadError(
        "That file is larger than 10 MB. Please pick a smaller one."
      );
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/homework/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId: assignment.id,
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size,
        }),
      });

      const body = (await res.json()) as {
        ok?: boolean;
        mode?: "live" | "preview";
        filePath?: string;
        signedUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !body.ok || !body.filePath) {
        setUploadError(
          body.error ??
            "We couldn't upload that file right now. Please try again."
        );
        return;
      }

      if (body.mode === "live" && body.signedUrl) {
        const putRes = await fetch(body.signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!putRes.ok) {
          setUploadError("File upload failed. Please try again.");
          return;
        }
      }

      setFilePath(body.filePath);
      setUploadedFileName(file.name);
      toast.success(`Attached "${file.name}"!`);
    } catch {
      setUploadError("Could not reach the upload server. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    const quizAnswersPayload = quizQuestions
      .filter((q) => selectedAnswers[q.id] !== undefined)
      .map((q) => ({
        questionId: q.id,
        selectedIndex: selectedAnswers[q.id] ?? 0,
      }));

    if (
      answer.trim().length === 0 &&
      !filePath &&
      quizAnswersPayload.length === 0
    ) {
      setSubmitError(
        "Answer at least one quiz question, write a short response, or upload a photo before submitting!"
      );
      return;
    }

    setSubmitting(true);
    const result = await submitHomeworkAction({
      assignmentId: assignment.id,
      answer,
      filePath,
      quizAnswers: quizAnswersPayload,
      submitMode: "submitted",
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      toast.error(result.error);
      return;
    }

    setStatus("submitted");
    const outcome = result.data;
    if (outcome?.badgeEarned) {
      setCelebrationBadge({
        label: outcome.badgeEarned.label,
        accentColor: outcome.badgeEarned.accentColor,
        iconName: outcome.badgeEarned.iconName,
        xpAwarded: outcome.xpAwarded,
      });
    } else {
      toast.success(
        `Homework submitted! +${outcome?.xpAwarded ?? data.xpRewardSubmit} XP`
      );
    }
  };

  const pill = getStatusPill(status);

  return (
    <StudentShell
      isPreview={isPreview}
      header={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/student/homework${previewQuery}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-base font-semibold text-cyan-400 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span>Back to My Homework</span>
          </Link>
          <StatusBadge variant={pill.variant} dot>
            {pill.label}
          </StatusBadge>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* 1. Mission Header Card */}
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {assignment.imageUrl ? (
              <div className="flex size-28 shrink-0 items-center justify-center rounded-3xl border border-white/12 bg-space-900/75 p-2 sm:size-32">
                <Image
                  src={assignment.imageUrl}
                  alt={`${assignment.subjectTitle} mission illustration`}
                  width={120}
                  height={120}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex size-24 shrink-0 items-center justify-center rounded-3xl border border-white/12"
                style={{
                  backgroundColor: `${assignment.accentColor}22`,
                  color: assignment.accentColor,
                }}
              >
                <StudentSubjectIcon
                  name={assignment.iconName}
                  className="size-12"
                />
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p
                className="font-heading text-sm font-semibold tracking-[0.1em] uppercase"
                style={{ color: assignment.accentColor }}
              >
                Day {assignment.dayNumber} · {assignment.subjectTitle}
              </p>
              <h1 className="type-h1 mt-1 text-ink-50">{assignment.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-base text-ink-300">
                <span>with {assignment.teacherName}</span>
                {assignment.dueAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock
                      className="size-4 text-gold-400"
                      aria-hidden="true"
                    />
                    Due {assignment.dueAt.slice(0, 10)}
                  </span>
                )}
              </div>

              {assignment.googleDocLink && (
                <div className="mt-4">
                  <Button
                    variant="secondary"
                    size="md"
                    leadingIcon={
                      <FileText className="size-4" aria-hidden="true" />
                    }
                    trailingIcon={
                      <ExternalLink className="size-4" aria-hidden="true" />
                    }
                    asChild
                  >
                    <a
                      href={assignment.googleDocLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Mission Google Doc
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </FeaturedCard>

        {/* 2. Teacher Feedback Speech Bubble (shown when reviewed) */}
        {initialSubmission.feedback && (
          <GlassCard className="border-gold-500/35 bg-gold-500/10 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <Avatar size="lg" goldRing>
                <AvatarFallback>
                  {getInitials(assignment.teacherName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <MessageSquare
                    className="size-5 text-gold-400"
                    aria-hidden="true"
                  />
                  <h2 className="font-heading text-xl font-semibold text-gold-400">
                    Feedback from {assignment.teacherName}
                  </h2>
                  {initialSubmission.score !== null && (
                    <StatusBadge variant="gold">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      Score: {initialSubmission.score}/100
                    </StatusBadge>
                  )}
                </div>
                <p className="mt-2.5 text-[18px] leading-relaxed text-ink-50">
                  &ldquo;{initialSubmission.feedback}&rdquo;
                </p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* 3. Mission Instructions */}
        <GlassCard className="p-6">
          <p className="type-eyebrow">Mission Briefing</p>
          <h2 className="type-h3 mt-1 text-ink-50">What to Do</h2>
          <p className="mt-3 max-w-prose text-[18px] leading-relaxed whitespace-pre-line text-ink-300">
            {assignment.instructions}
          </p>
        </GlassCard>

        {/* 4. One-Question-at-a-Time Interactive Quiz */}
        {quizQuestions.length > 0 && currentQuestion && (
          <GlassCard className="p-6 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="type-eyebrow">Interactive Science Quiz</p>
                <h2 className="type-h3 mt-1 text-ink-50">
                  Question {quizIndex + 1} of {quizQuestions.length}
                </h2>
              </div>
              <StatusBadge variant="gold">
                {correctCount} / {quizQuestions.length} correct
              </StatusBadge>
            </div>

            <ProgressBar
              value={answeredCount}
              max={quizQuestions.length}
              tone="cyan"
              size="sm"
              className="mb-6"
            />

            <p className="font-heading text-[22px] leading-snug font-semibold text-ink-50">
              {currentQuestion.prompt}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const chosen = selectedAnswers[currentQuestion.id];
                const isChosen = chosen === idx;
                const hasAnswered = chosen !== undefined;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleSelectOption(currentQuestion.id, idx)}
                    className={cn(
                      "flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-[18px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                      !hasAnswered &&
                        "border-white/12 bg-space-800/75 text-ink-50 hover:border-cyan-400/55 hover:bg-space-700/75",
                      hasAnswered &&
                        isChosen &&
                        isCorrectOpt &&
                        "border-success bg-success/15 text-ink-50",
                      hasAnswered &&
                        isChosen &&
                        !isCorrectOpt &&
                        "border-danger bg-danger/15 text-ink-50",
                      hasAnswered &&
                        !isChosen &&
                        isCorrectOpt &&
                        "border-success/50 bg-success/8 text-ink-50",
                      hasAnswered &&
                        !isChosen &&
                        !isCorrectOpt &&
                        "border-white/8 bg-space-900/55 text-ink-300"
                    )}
                  >
                    <span>{opt}</span>
                    {hasAnswered && isCorrectOpt && (
                      <CheckCircle2
                        className="size-6 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    )}
                    {hasAnswered && isChosen && !isCorrectOpt && (
                      <XCircle
                        className="size-6 shrink-0 text-danger"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant feedback explanation */}
            {selectedAnswers[currentQuestion.id] !== undefined && (
              <div
                role="status"
                className={cn(
                  "mt-5 rounded-2xl border p-4 text-[18px]",
                  selectedAnswers[currentQuestion.id] ===
                    currentQuestion.correctIndex
                    ? "border-success/40 bg-success/12 text-ink-50"
                    : "border-warning/40 bg-warning/12 text-ink-50"
                )}
              >
                <p className="font-heading font-semibold">
                  {selectedAnswers[currentQuestion.id] ===
                  currentQuestion.correctIndex
                    ? "Spot on, scientist!"
                    : "Good try — here's the science clue:"}
                </p>
                {currentQuestion.explanation && (
                  <p className="mt-1 text-base text-ink-300">
                    {currentQuestion.explanation}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={quizIndex === 0}
                onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                leadingIcon={
                  <ArrowLeft className="size-4" aria-hidden="true" />
                }
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={quizIndex >= quizQuestions.length - 1}
                onClick={() =>
                  setQuizIndex((i) => Math.min(quizQuestions.length - 1, i + 1))
                }
                trailingIcon={
                  <ArrowRight className="size-4" aria-hidden="true" />
                }
              >
                Next Question
              </Button>
            </div>
          </GlassCard>
        )}

        {/* 5. Written Answer & Private Upload Zone */}
        <GlassCard className="flex flex-col gap-6 p-6 sm:p-7">
          <div>
            <label
              htmlFor="student-mission-answer"
              className="font-heading text-xl font-semibold text-ink-50"
            >
              Your Science Response
            </label>
            <p className="mt-1 text-base text-ink-300">
              Share what you discovered or answer the mission prompt below!
            </p>
            <Textarea
              id="student-mission-answer"
              rows={5}
              disabled={isLocked}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your discoveries, observations, or questions here…"
              className="mt-3 text-[18px] leading-relaxed"
            />
          </div>

          {assignment.allowUpload && (
            <div>
              <p className="font-heading text-xl font-semibold text-ink-50">
                Upload a Photo or PDF (Optional)
              </p>
              <p className="mt-1 text-base text-ink-300">
                Drop a photo of your drawing or notes (JPG, PNG, WebP, or PDF up
                to 10 MB). Stored privately for your teacher only.
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isLocked) setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (isLocked) return;
                  const dropped = e.dataTransfer.files[0];
                  if (dropped) void handleFileUpload(dropped);
                }}
                className={cn(
                  "mt-3 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
                  dragActive
                    ? "border-cyan-400 bg-cyan-400/12"
                    : "border-space-600 bg-space-900/60"
                )}
              >
                <Upload
                  className="mb-2 size-8 text-cyan-400"
                  aria-hidden="true"
                />
                <p className="text-[18px] font-medium text-ink-50">
                  Drop a photo of your work or tap to upload
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  disabled={isLocked || uploading}
                  className="sr-only"
                  aria-label="Upload homework photo or PDF"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) void handleFileUpload(selected);
                  }}
                />

                <Button
                  type="button"
                  variant="secondary"
                  size="student"
                  loading={uploading}
                  disabled={isLocked}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 text-[18px]"
                >
                  Choose File
                </Button>
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="mt-2 flex items-center gap-2 text-base text-danger"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  <span>{uploadError}</span>
                </p>
              )}

              {uploadedFileName && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-success/35 bg-success/10 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText
                      className="size-5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <span className="truncate text-base font-medium text-ink-50">
                      {uploadedFileName}
                    </span>
                  </div>
                  {!isLocked && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remove attached file"
                      onClick={() => {
                        setFilePath(null);
                        setUploadedFileName(null);
                      }}
                    >
                      <Trash2 className="size-4 text-danger" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-danger/40 bg-danger/12 p-4 text-base text-ink-50"
            >
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-danger"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          {/* Giant Submit Mission Button */}
          {!isLocked && (
            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                size="student"
                loading={submitting}
                onClick={handleSubmit}
                leadingIcon={<Rocket className="size-6" aria-hidden="true" />}
                className="min-h-[60px] w-full text-[20px] shadow-glow-gold sm:w-auto sm:min-w-[260px]"
              >
                {status === "submitted"
                  ? "Update Submission"
                  : "Submit Mission"}
              </Button>
            </div>
          )}
        </GlassCard>
      </div>

      <BadgeCelebration
        badge={celebrationBadge}
        onClose={() => setCelebrationBadge(null)}
      />
    </StudentShell>
  );
}
