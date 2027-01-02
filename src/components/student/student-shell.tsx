"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ExternalLink, GraduationCap, LogOut } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, StatusBadge, toast } from "@/components/ui";
import { STUDENT_NAV_DEFINITIONS } from "./student-nav";

export interface StudentShellProps {
  /** Optional announcement banner rendered above the main header. */
  announcement?: ReactNode;
  /** Optional custom header slot (e.g. Greeting + Attendance pill on Home). */
  header?: ReactNode;
  /** Show subtle preview pill when Supabase is unconfigured. */
  isPreview?: boolean;
  /** Direct Google Classroom URL for the sidebar quick-launch panel. */
  classroomLink?: string | null;
  /** Optional Classroom join code shown in the sidebar panel. */
  classroomCode?: string | null;
  /** Unused legacy prop kept optional for backwards compatibility. */
  pendingHomeworkCount?: number;
  children: ReactNode;
}

function StudentSignOutForm({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <form
      action="/auth/signout"
      method="post"
      className={fullWidth ? "w-full" : undefined}
    >
      <Button
        type="submit"
        variant="ghost"
        size="md"
        leadingIcon={<LogOut className="size-5" aria-hidden="true" />}
        className={
          fullWidth
            ? "min-h-[48px] w-full justify-start text-base"
            : "min-h-[44px] text-sm"
        }
      >
        Sign Out
      </Button>
    </form>
  );
}

/**
 * Kid-first Student Mission Control shell:
 * Simplified around Home, Attendance, Certificate, and a direct Google Classroom
 * link panel in the sidebar footer.
 */
export function StudentShell({
  announcement,
  header,
  isPreview = false,
  classroomLink,
  classroomCode,
  children,
}: StudentShellProps) {
  const pathname = usePathname() ?? "/student";

  const items: DashboardNavItem[] = STUDENT_NAV_DEFINITIONS.map((def) => {
    const Icon = def.icon;
    const active =
      def.key === "home"
        ? pathname === "/student"
        : def.key === "certificate"
          ? pathname === "/student/badges" ||
            pathname.startsWith("/student/badges/")
          : false;

    let href = def.href;
    if (isPreview) {
      href = def.href.includes("#")
        ? def.href.replace("#", "?preview=1#")
        : `${def.href}?preview=1`;
    }

    return {
      label: def.label,
      href,
      icon: <Icon className="size-5" strokeWidth={2} aria-hidden="true" />,
      active,
    };
  });

  const handleClassroomClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!classroomLink || classroomLink.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Your real Google Classroom link unlocks once camp staff share it!"
      );
    }
  };

  return (
    <DashboardShell
      variant="student"
      roleLabel="Mission Control"
      brandHref={isPreview ? "/student?preview=1" : "/student"}
      items={items}
      announcement={announcement}
      sidebarFooter={
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-gold-500/30 bg-gold-500/10 p-3">
            <p className="flex items-center gap-1.5 font-heading text-sm font-semibold text-gold-400">
              <GraduationCap className="size-4" aria-hidden="true" />
              <span>Google Classroom</span>
            </p>
            <p className="mt-1 text-xs leading-snug text-ink-300">
              Homework, quizzes &amp; recordings live here.
            </p>
            {classroomCode && (
              <p className="mt-1.5 font-mono text-xs font-bold text-ink-50">
                Code: {classroomCode}
              </p>
            )}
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
              onClick={handleClassroomClick}
              className="mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-gold-shine px-3 text-sm font-bold text-space-950 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <span>Open</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          {isPreview && (
            <StatusBadge variant="info" dot className="w-fit">
              Preview Mode
            </StatusBadge>
          )}
          <StudentSignOutForm fullWidth />
        </div>
      }
      header={
        header ? (
          <div className="mx-auto w-full max-w-[1120px]">{header}</div>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-[1120px]">{children}</div>
    </DashboardShell>
  );
}
