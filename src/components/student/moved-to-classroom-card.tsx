"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { useState } from "react";
import { Button, FeaturedCard, StatusBadge, toast } from "@/components/ui";
import { StudentShell } from "./student-shell";

export interface MovedToClassroomCardProps {
  eyebrow: string;
  title: string;
  description: string;
  classroomLink: string | null;
  classroomCode: string | null;
  isPreview: boolean;
}

/**
 * Kid-friendly card displayed on legacy `/student/homework`,
 * `/student/homework/[day]`, and `/student/recordings` routes so zero routes 404
 * and students go straight to Google Classroom.
 */
export function MovedToClassroomCard({
  eyebrow,
  title,
  description,
  classroomLink,
  classroomCode,
  isPreview,
}: MovedToClassroomCardProps) {
  const [copied, setCopied] = useState(false);
  const homeHref = isPreview ? "/student?preview=1" : "/student";

  const handleOpenClassroom = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!classroomLink || classroomLink.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Your real Google Classroom link unlocks once camp staff share it!"
      );
    }
  };

  const handleCopyCode = async () => {
    if (!classroomCode) return;
    try {
      await navigator.clipboard.writeText(classroomCode);
      setCopied(true);
      toast.success(`Copied join code ${classroomCode}`);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Couldn't copy automatically — please highlight the code.");
    }
  };

  return (
    <StudentShell
      isPreview={isPreview}
      classroomLink={classroomLink}
      classroomCode={classroomCode}
      header={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={homeHref}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-base font-semibold text-cyan-400 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <StatusBadge variant="gold" dot>
            Google Classroom
          </StatusBadge>
        </div>
      }
    >
      <FeaturedCard className="mx-auto max-w-2xl p-7 text-center sm:p-10">
        <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-3xl border border-gold-500/40 bg-gold-500/15 text-gold-400 shadow-glow-gold">
          <GraduationCap
            className="size-10"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <p className="type-eyebrow">{eyebrow}</p>
        <h1 className="type-h1 mt-2 text-ink-50">{title}</h1>
        <p className="mx-auto mt-3 max-w-lg text-[18px] leading-relaxed text-ink-300">
          {description}
        </p>

        {classroomCode && (
          <div className="mx-auto mt-6 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-gold-500/35 bg-space-900/75 px-5 py-3.5">
            <div className="text-left">
              <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                Class Join Code
              </p>
              <p className="font-mono text-xl font-bold tracking-wider text-gold-400">
                {classroomCode}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleCopyCode}
              leadingIcon={
                copied ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )
              }
            >
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        )}

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            variant="primary"
            size="student"
            leadingIcon={
              <GraduationCap className="size-6" aria-hidden="true" />
            }
            trailingIcon={
              <ExternalLink className="size-5" aria-hidden="true" />
            }
            className="min-h-[60px] w-full text-[20px] shadow-glow-gold sm:w-auto sm:min-w-[260px]"
            asChild
          >
            <a
              href={classroomLink ?? "#preview-classroom"}
              target={
                classroomLink && !classroomLink.startsWith("#")
                  ? "_blank"
                  : undefined
              }
              rel={
                classroomLink && !classroomLink.startsWith("#")
                  ? "noopener noreferrer"
                  : undefined
              }
              onClick={handleOpenClassroom}
            >
              Open Google Classroom
            </a>
          </Button>

          <Button
            variant="secondary"
            size="student"
            className="min-h-[56px] w-full text-[18px] sm:w-auto"
            asChild
          >
            <Link href={homeHref}>Go Home</Link>
          </Button>
        </div>

        <p className="mt-6 text-base text-ink-300">
          This website tracks your{" "}
          <strong className="text-ink-50">Attendance</strong> and your{" "}
          <strong className="text-ink-50">Certificate of Completion</strong>.
        </p>
      </FeaturedCard>
    </StudentShell>
  );
}
