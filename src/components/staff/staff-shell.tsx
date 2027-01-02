"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, StatusBadge } from "@/components/ui";
import { STAFF_NAV_DEFINITIONS } from "./staff-nav";

export interface StaffShellProps {
  /** Page heading shown in the top bar. */
  title: string;
  /** Optional concise subtitle under the page heading. */
  description?: string;
  /** Optional small eyebrow label (default: "Staff Console"). */
  eyebrow?: string;
  /** Show a subtle Preview Mode pill when Supabase isn't linked yet. */
  isPreview?: boolean;
  /** Optional pending registration count shown as a sidebar badge. */
  pendingCount?: number;
  /** Optional unread messages count shown as a sidebar badge. */
  unreadMessagesCount?: number;
  /** Optional right-aligned page actions (e.g., Export CSV, Add button). */
  actions?: ReactNode;
  children: ReactNode;
}

function StaffSignOutButton({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <form
      action="/auth/signout"
      method="post"
      className={fullWidth ? "w-full" : undefined}
    >
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        leadingIcon={<LogOut className="size-4" aria-hidden="true" />}
        className={fullWidth ? "w-full justify-start" : undefined}
      >
        Sign Out
      </Button>
    </form>
  );
}

/**
 * Shared Staff Console Shell wrapping DashboardShell (variant="staff") with
 * all 10 routes, exact active matching for `/staff`, Preview Mode badge,
 * public-site link, and working Sign Out button (DESIGN.md §9.10).
 */
export function StaffShell({
  title,
  description,
  eyebrow = "Staff Console",
  isPreview = false,
  pendingCount,
  unreadMessagesCount,
  actions,
  children,
}: StaffShellProps) {
  const pathname = usePathname() ?? "/staff";

  const items: DashboardNavItem[] = STAFF_NAV_DEFINITIONS.map((def) => {
    const Icon = def.icon;
    const active = def.exact
      ? pathname === def.href
      : pathname === def.href || pathname.startsWith(`${def.href}/`);

    let badge: number | undefined;
    if (def.key === "registrations" && pendingCount && pendingCount > 0) {
      badge = pendingCount;
    } else if (
      def.key === "messages" &&
      unreadMessagesCount &&
      unreadMessagesCount > 0
    ) {
      badge = unreadMessagesCount;
    }

    return {
      label: def.label,
      mobileLabel: def.mobileLabel,
      href: def.href,
      icon: <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />,
      badge,
      active,
    };
  });

  return (
    <DashboardShell
      variant="staff"
      roleLabel="Staff Console"
      brandHref="/staff"
      items={items}
      sidebarFooter={
        <div className="flex flex-col gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<ExternalLink className="size-4" aria-hidden="true" />}
            className="w-full justify-start"
            asChild
          >
            <Link href="/">Public Site</Link>
          </Button>
          <StaffSignOutButton fullWidth />
        </div>
      }
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="type-eyebrow">{eyebrow}</p>
              {isPreview && (
                <StatusBadge variant="info" dot>
                  Preview Mode
                </StatusBadge>
              )}
            </div>
            <h1 className="type-h2 mt-1 truncate text-ink-50">{title}</h1>
            {description && (
              <p className="type-small mt-1 max-w-2xl text-ink-300">
                {description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {actions}
            <div className="lg:hidden">
              <StaffSignOutButton />
            </div>
          </div>
        </div>
      }
    >
      <div className="mx-auto w-full max-w-[1280px]">{children}</div>
    </DashboardShell>
  );
}
