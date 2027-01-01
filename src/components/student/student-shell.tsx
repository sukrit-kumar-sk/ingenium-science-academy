"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, StatusBadge } from "@/components/ui";
import { STUDENT_NAV_DEFINITIONS } from "./student-nav";

export interface StudentShellProps {
  /** Optional announcement banner rendered above the main header. */
  announcement?: ReactNode;
  /** Optional custom header slot (e.g. Greeting + XP ring on Home). */
  header?: ReactNode;
  /** Show subtle preview pill when Supabase is unconfigured. */
  isPreview?: boolean;
  /** Pending homework count shown as a friendly badge on the Homework nav item. */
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
 * Kid-first Student Mission Control shell (DESIGN.md §8 & §9.7):
 * Wraps DashboardShell in `student` mode (>=18px text, >=56px touch targets,
 * desktop sidebar + responsive mobile bottom tab bar).
 */
export function StudentShell({
  announcement,
  header,
  isPreview = false,
  pendingHomeworkCount,
  children,
}: StudentShellProps) {
  const pathname = usePathname() ?? "/student";

  const items: DashboardNavItem[] = STUDENT_NAV_DEFINITIONS.map((def) => {
    const Icon = def.icon;
    const active = def.exact
      ? pathname === def.href
      : pathname === def.href || pathname.startsWith(`${def.href}/`);

    const badge =
      def.key === "homework" && pendingHomeworkCount && pendingHomeworkCount > 0
        ? pendingHomeworkCount
        : undefined;

    const href = isPreview ? `${def.href}?preview=1` : def.href;

    return {
      label: def.label,
      href,
      icon: <Icon className="size-5" strokeWidth={2} aria-hidden="true" />,
      badge,
      active,
    };
  });

  return (
    <DashboardShell
      variant="student"
      roleLabel="Mission Control"
      brandHref="/student"
      items={items}
      announcement={announcement}
      sidebarFooter={
        <div className="flex flex-col gap-2">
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
