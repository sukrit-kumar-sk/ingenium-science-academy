"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Settings,
  Video,
} from "lucide-react";
import {
  Button,
  FeaturedCard,
  GlassCard,
  StatusBadge,
  toast,
} from "@/components/ui";
import type { StaffDivisionRecord } from "@/lib/staff/preview-data";

export interface HomeworkManagerProps {
  divisions: StaffDivisionRecord[];
  isPreview?: boolean;
}

/**
 * Staff Google Classroom Hub (`/staff/homework`).
 * Replaces the legacy on-site assignment builder & grading queue because all
 * assignments, quizzes, materials, grading, feedback, and recordings live
 * directly in Google Classroom.
 */
export function HomeworkManager({
  divisions,
  isPreview = false,
}: HomeworkManagerProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopyCode = async (divisionId: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(divisionId);
      toast.success(`Copied Classroom code ${code}`);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      toast.error("Couldn't copy automatically — please highlight the code.");
    }
  };

  return (
    <div className="space-y-6">
      <FeaturedCard className="p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-gold-500/35 bg-gold-500/15 text-gold-400">
              <GraduationCap className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <StatusBadge variant="gold" dot>
                Google Classroom Workflow
              </StatusBadge>
              <h2 className="type-h2 text-ink-50">
                Assignments Are on Google Classroom
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-300">
                To keep things simple for campers, parents, and instructors, all{" "}
                <strong className="text-ink-50">homework</strong>,{" "}
                <strong className="text-ink-50">quizzes</strong>,{" "}
                <strong className="text-ink-50">grading &amp; feedback</strong>,{" "}
                <strong className="text-ink-50">class materials</strong>, and{" "}
                <strong className="text-ink-50">session recordings</strong> are
                managed directly in Google Classroom. This website handles{" "}
                <strong className="text-ink-50">Attendance</strong>,{" "}
                <strong className="text-ink-50">
                  Certificates of Completion
                </strong>
                , and private Classroom / Meet links.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              leadingIcon={<Settings className="size-4" aria-hidden="true" />}
              asChild
            >
              <Link href="/staff/settings">Edit Classroom Links</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<Video className="size-4" aria-hidden="true" />}
              asChild
            >
              <Link href="/staff/sessions">Sessions &amp; Meet</Link>
            </Button>
          </div>
        </div>
      </FeaturedCard>

      {/* Division Google Classroom Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {divisions.map((div) => {
          const hasLink = Boolean(div.classroom_link);
          return (
            <GlassCard
              key={div.id}
              className="flex flex-col justify-between gap-5 p-6"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-ink-50">
                      {div.name}
                    </h3>
                    <p className="text-xs text-ink-300">
                      {div.recommended_grades} · {div.approved_count} approved
                    </p>
                  </div>
                  <StatusBadge variant={hasLink ? "approved" : "pending"}>
                    {hasLink ? "Link Set" : "Missing Link"}
                  </StatusBadge>
                </div>

                {div.classroom_code ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-gold-500/25 bg-space-900/75 px-3.5 py-2.5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-ink-300 uppercase">
                        Join Code
                      </p>
                      <p className="font-mono text-sm font-bold text-gold-400">
                        {div.classroom_code}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        handleCopyCode(div.id, div.classroom_code!)
                      }
                      leadingIcon={
                        copiedId === div.id ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )
                      }
                    >
                      {copiedId === div.id ? "Copied" : "Copy"}
                    </Button>
                  </div>
                ) : (
                  <p className="rounded-xl border border-white/8 bg-space-900/60 px-3.5 py-2.5 text-xs text-ink-300">
                    No join code saved yet. Add one in Settings.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {div.classroom_link && !isPreview ? (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    leadingIcon={
                      <GraduationCap className="size-4" aria-hidden="true" />
                    }
                    trailingIcon={
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    }
                    asChild
                  >
                    <a
                      href={div.classroom_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Google Classroom
                    </a>
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    leadingIcon={
                      <Settings className="size-4" aria-hidden="true" />
                    }
                    asChild
                  >
                    <Link href="/staff/settings">
                      {hasLink ? "Edit Link in Settings" : "Add Classroom Link"}
                    </Link>
                  </Button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassCard className="p-5 text-xs leading-relaxed text-ink-300">
        <strong className="text-ink-50">Tip for staff:</strong> Export the
        approved roster CSV from{" "}
        <Link
          href="/staff/registrations"
          className="text-cyan-400 underline-offset-4 hover:underline"
        >
          Registrations
        </Link>{" "}
        to invite students with Google emails directly into each division&apos;s
        Classroom. Students without a Google email can join with the division
        join code above on a parent&apos;s account.
      </GlassCard>
    </div>
  );
}
