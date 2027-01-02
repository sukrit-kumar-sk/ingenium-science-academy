"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  KeyRound,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { AnnouncementBanner } from "@/components/layout";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  GlassCard,
  StatusBadge,
  toast,
} from "@/components/ui";
import type { ParentChildOverview, ParentDashboardData } from "@/lib/parent";
import { formatCampDateRangeLong } from "@/lib/time";
import { cn } from "@/lib/utils";
import { ChildDetailTabs } from "./child-detail-tabs";
import { FeedbackSurveyCard } from "./feedback-survey-card";
import { ParentShell } from "./parent-shell";

export interface ParentDashboardViewProps {
  initialData: ParentDashboardData;
}

function getStatusVariant(status: ParentChildOverview["status"]) {
  switch (status) {
    case "approved":
      return "approved" as const;
    case "waitlist":
      return "waitlist" as const;
    case "rejected":
      return "rejected" as const;
    default:
      return "pending" as const;
  }
}

export function ParentDashboardView({ initialData }: ParentDashboardViewProps) {
  const [childrenList, setChildrenList] = useState<ParentChildOverview[]>(
    initialData.children
  );
  const [selectedChildId, setSelectedChildId] = useState<string | null>(
    initialData.children[0]?.id ?? null
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [conductOpen, setConductOpen] = useState(false);

  const selectedChild = useMemo(
    () =>
      childrenList.find((child) => child.id === selectedChildId) ??
      childrenList[0] ??
      null,
    [childrenList, selectedChildId]
  );

  // Only show Classroom codes/links for explicitly APPROVED children
  const approvedClassrooms = useMemo(() => {
    const seen = new Set<number>();
    const items: Array<{
      divisionId: number;
      divisionName: string;
      code: string | null;
      link: string | null;
    }> = [];
    for (const child of childrenList) {
      if (child.status !== "approved") continue;
      if (!child.classroomCode && !child.classroomLink) continue;
      if (seen.has(child.divisionId)) continue;
      seen.add(child.divisionId);
      items.push({
        divisionId: child.divisionId,
        divisionName: child.divisionName,
        code: child.classroomCode,
        link: child.classroomLink,
      });
    }
    return items;
  }, [childrenList]);

  const campDateLabel = formatCampDateRangeLong(
    initialData.campSettings.campStartDate,
    initialData.campSettings.campEndDate
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied Classroom code ${code}`);
      window.setTimeout(() => setCopiedCode(null), 2500);
    } catch {
      toast.error("Couldn't copy automatically — select the code to copy.");
    }
  };

  const handleClassroomLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: string | null
  ) => {
    if (!link || link.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Real Google Classroom links appear here once configured by camp staff."
      );
    }
  };

  const handleChildUpdated = (updated: ParentChildOverview) => {
    setChildrenList((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  const activeAnnouncement = initialData.announcements[0];
  const minAttendance = initialData.campSettings.certificateMinAttendance;

  return (
    <ParentShell
      title={`Welcome, ${initialData.parentName}`}
      description={`${initialData.campSettings.campName} · Manage registrations, Google Classroom access, attendance, and certificates for your family.`}
      isPreview={initialData.isPreview}
      announcement={
        activeAnnouncement ? (
          <AnnouncementBanner
            label={activeAnnouncement.title}
            message={activeAnnouncement.message}
            action={
              activeAnnouncement.actionLabel && activeAnnouncement.actionHref
                ? {
                    label: activeAnnouncement.actionLabel,
                    href: activeAnnouncement.actionHref,
                  }
                : undefined
            }
          />
        ) : undefined
      }
      actions={
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<UserPlus className="size-4" aria-hidden="true" />}
          asChild
        >
          <Link href="/register?addChild=1">Add Another Child</Link>
        </Button>
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Main Column: Child Cards + Detail Tabs + Survey */}
        <div className="space-y-6 lg:col-span-8">
          {/* Child Summary Cards */}
          {childrenList.length === 0 ? (
            <GlassCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-400">
                <UserPlus className="size-7" aria-hidden="true" />
              </div>
              <h2 className="type-h3 text-ink-50">
                No children registered yet
              </h2>
              <p className="max-w-md text-sm text-ink-300">
                Add your young scientist to reserve their seat for{" "}
                {initialData.campSettings.campName}.
              </p>
              <Button variant="primary" size="md" asChild>
                <Link href="/register?addChild=1">Register a Child</Link>
              </Button>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {childrenList.map((child) => {
                const isSelected = selectedChild?.id === child.id;
                const remainingDays = Math.max(
                  minAttendance - child.attendanceCount,
                  0
                );
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedChildId(child.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "group flex cursor-pointer flex-col gap-4 rounded-2xl border p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                      isSelected
                        ? "border-gold-400/70 bg-space-800/90 shadow-[0_0_24px_rgba(245,185,53,0.18)]"
                        : "border-white/10 bg-space-800/65 hover:border-cyan-400/40"
                    )}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-heading text-lg font-bold text-ink-50">
                          {child.firstName} {child.lastName}
                        </h2>
                        <p className="text-xs text-ink-300">
                          {child.divisionName} · Grade {child.grade}
                        </p>
                      </div>
                      <StatusBadge variant={getStatusVariant(child.status)}>
                        {child.status.charAt(0).toUpperCase() +
                          child.status.slice(1)}
                      </StatusBadge>
                    </div>

                    <div className="grid w-full grid-cols-3 gap-2 border-t border-white/8 pt-3.5 text-center">
                      <div className="rounded-xl bg-space-900/65 px-2 py-2">
                        <p className="font-heading text-base font-bold text-cyan-400 tabular-nums">
                          {child.attendanceCount}/{child.totalSessions}
                        </p>
                        <p className="text-[11px] text-ink-300">Attendance</p>
                      </div>
                      <div className="rounded-xl bg-space-900/65 px-2 py-2">
                        <p className="font-heading text-base font-bold text-gold-400">
                          {child.status === "approved" ? "Active" : "Locked"}
                        </p>
                        <p className="text-[11px] text-ink-300">Classroom</p>
                      </div>
                      <div className="rounded-xl bg-space-900/65 px-2 py-2">
                        <p className="font-heading text-base font-bold text-success">
                          {child.certificateUnlocked
                            ? "Ready"
                            : `${remainingDays} left`}
                        </p>
                        <p className="text-[11px] text-ink-300">Certificate</p>
                      </div>
                    </div>

                    <div className="flex w-full items-center justify-between text-xs font-semibold">
                      <span
                        className={
                          isSelected
                            ? "text-gold-400"
                            : "text-cyan-400 group-hover:text-ink-50"
                        }
                      >
                        {isSelected
                          ? "Viewing details below"
                          : "Open child details →"}
                      </span>
                      <span className="font-mono text-[11px] text-ink-300">
                        @{child.username}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected Child Detail Tabs */}
          {selectedChild && (
            <ChildDetailTabs
              key={selectedChild.id}
              child={selectedChild}
              certificateMinAttendance={minAttendance}
              isPreview={initialData.isPreview}
              onChildUpdated={handleChildUpdated}
            />
          )}

          {/* End-of-Camp Feedback Survey */}
          <FeedbackSurveyCard
            initialSubmitted={initialData.feedbackSubmitted}
            isCampFinished={initialData.isCampFinished}
            isPreview={initialData.isPreview}
            firstChildId={selectedChild?.id ?? null}
          />
        </div>

        {/* Right Side Column: Camp Info & Approved Google Classrooms */}
        <aside
          id="camp-info"
          className="space-y-5 lg:sticky lg:top-6 lg:col-span-4"
        >
          <GlassCard className="space-y-5 p-6">
            <div className="space-y-1">
              <p className="type-eyebrow">Camp Info</p>
              <h2 className="font-heading text-xl font-bold text-ink-50">
                {initialData.campSettings.campName}
              </h2>
            </div>

            <div className="space-y-3 border-t border-white/8 pt-4 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays
                  className="mt-0.5 size-4 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-ink-50">Camp Dates</p>
                  <p className="text-xs text-ink-300">{campDateLabel}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-ink-50">Contact Email</p>
                  <a
                    href={`mailto:${initialData.campSettings.contactEmail}`}
                    className="block text-xs break-all text-cyan-400 underline-offset-4 hover:underline"
                  >
                    {initialData.campSettings.contactEmail}
                  </a>
                </div>
              </div>
            </div>

            {/* Approved Google Classroom Access ONLY */}
            <div className="space-y-3 border-t border-white/8 pt-4">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-gold-400" aria-hidden="true" />
                <h3 className="font-heading text-sm font-semibold text-ink-50">
                  Google Classroom
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-ink-300">
                All homework, assignments, quizzes, materials, and session
                recordings are posted on Google Classroom.
              </p>

              {approvedClassrooms.length === 0 ? (
                <p className="rounded-xl border border-white/8 bg-space-900/60 p-3 text-xs leading-relaxed text-ink-300">
                  Classroom links and join codes appear here automatically once
                  a child&apos;s registration is approved by camp staff.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {approvedClassrooms.map((cls) => (
                    <div
                      key={cls.divisionId}
                      className="rounded-xl border border-gold-500/25 bg-gold-500/8 p-3.5"
                    >
                      <p className="text-xs font-semibold text-ink-50">
                        {cls.divisionName}
                      </p>
                      {cls.code && (
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold tracking-wider text-gold-400">
                            {cls.code}
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            leadingIcon={
                              copiedCode === cls.code ? (
                                <Check
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Copy className="size-3.5" aria-hidden="true" />
                              )
                            }
                            onClick={() => handleCopyCode(cls.code!)}
                          >
                            {copiedCode === cls.code ? "Copied" : "Copy"}
                          </Button>
                        </div>
                      )}
                      {cls.link && (
                        <Button
                          variant="primary"
                          size="sm"
                          className="mt-3 w-full"
                          leadingIcon={
                            <GraduationCap
                              className="size-4"
                              aria-hidden="true"
                            />
                          }
                          trailingIcon={
                            <ExternalLink
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          }
                          asChild
                        >
                          <a
                            href={cls.link}
                            target={
                              !cls.link.startsWith("#") ? "_blank" : undefined
                            }
                            rel={
                              !cls.link.startsWith("#")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onClick={(e) =>
                              handleClassroomLinkClick(e, cls.link)
                            }
                          >
                            Open Google Classroom
                          </a>
                        </Button>
                      )}
                      <p className="mt-2 text-[11px] leading-snug text-ink-300">
                        Optional: kids without a Google email can join using
                        this code on a parent&apos;s Google account.
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Code of Conduct & Quick Links */}
            <div className="space-y-2.5 border-t border-white/8 pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                leadingIcon={
                  <ShieldCheck className="size-4" aria-hidden="true" />
                }
                onClick={() => setConductOpen(true)}
              >
                Camp Code of Conduct
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                leadingIcon={<BookOpen className="size-4" aria-hidden="true" />}
                asChild
              >
                <Link href="/curriculum">View 10-Day Curriculum</Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                leadingIcon={<Award className="size-4" aria-hidden="true" />}
                asChild
              >
                <Link href="/faq">Parent FAQ</Link>
              </Button>
            </div>
          </GlassCard>

          <GlassCard className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-50">
              <FileText className="size-4 text-cyan-400" aria-hidden="true" />
              <span>Need to register a sibling?</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-300">
              Add another child under your existing parent account—no need to
              re-enter your contact details from scratch.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              leadingIcon={<UserPlus className="size-4" aria-hidden="true" />}
              asChild
            >
              <Link href="/register?addChild=1">Add Another Child</Link>
            </Button>
          </GlassCard>
        </aside>
      </div>

      {/* Code of Conduct Summary Dialog */}
      <Dialog open={conductOpen} onOpenChange={setConductOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Camp Code of Conduct</DialogTitle>
            <DialogDescription>
              Accepted by parents during registration to keep every live session
              safe, kind, and welcoming.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-300">
            <li>
              <strong className="text-ink-50">Be kind &amp; respectful:</strong>{" "}
              Celebrate every classmate&apos;s curiosity and keep chat positive
              and on-topic.
            </li>
            <li>
              <strong className="text-ink-50">Protect privacy:</strong> Never
              share private Google Meet or Classroom links outside your family.
            </li>
            <li>
              <strong className="text-ink-50">Camera choice:</strong> Cameras
              are optional—only students with parental recording consent appear
              on camera.
            </li>
            <li>
              <strong className="text-ink-50">Safety first:</strong> Instructors
              actively moderate all sessions using Google Meet host controls.
            </li>
          </ul>
          <DialogFooter>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setConductOpen(false)}
            >
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ParentShell>
  );
}
