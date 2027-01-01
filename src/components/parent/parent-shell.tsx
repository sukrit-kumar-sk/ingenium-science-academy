"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Home, LogOut, UserPlus } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, StatusBadge } from "@/components/ui";

export interface ParentShellProps {
  /** Heading shown in the top bar. */
  title: string;
  /** Optional subtitle under the page heading. */
  description?: string;
  /** Show a subtle Preview Mode badge when Supabase isn't configured yet. */
  isPreview?: boolean;
  /** Optional announcement banner rendered above the header. */
  announcement?: ReactNode;
  /** Optional right-side header actions. */
  actions?: ReactNode;
  children: ReactNode;
}

function ParentSignOutButton({ fullWidth = false }: { fullWidth?: boolean }) {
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
 * Parent Portal Shell wrapping DashboardShell (variant="parent"):
 * Calm, trustworthy navigation with quick access to Overview, Camp Info,
 * Add Another Child, Public Site, and Sign Out (DESIGN.md §9.9).
 */
export function ParentShell({
  title,
  description,
  isPreview = false,
  announcement,
  actions,
  children,
}: ParentShellProps) {
  const items: DashboardNavItem[] = [
    {
      label: "Overview",
      href: "/parent",
      icon: <Home className="size-4" strokeWidth={1.75} aria-hidden="true" />,
      active: true,
    },
    {
      label: "Camp Info",
      href: "/parent#camp-info",
      icon: (
        <BookOpen className="size-4" strokeWidth={1.75} aria-hidden="true" />
      ),
      active: false,
    },
    {
      label: "Add Child",
      href: "/register?addChild=1",
      icon: (
        <UserPlus className="size-4" strokeWidth={1.75} aria-hidden="true" />
      ),
      active: false,
    },
  ];

  return (
    <DashboardShell
      variant="parent"
      roleLabel="Parent Portal"
      brandHref="/parent"
      items={items}
      announcement={announcement}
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
          <ParentSignOutButton fullWidth />
        </div>
      }
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="type-eyebrow">Parent Portal</p>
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
              <ParentSignOutButton />
            </div>
          </div>
        </div>
      }
    >
      <div className="mx-auto w-full max-w-[1200px]">{children}</div>
    </DashboardShell>
  );
}
