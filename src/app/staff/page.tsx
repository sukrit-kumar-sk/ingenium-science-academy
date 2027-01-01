import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, FeaturedCard, GlassCard, StatusBadge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Staff Console",
  description: "Staff administration console for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

const STAFF_NAV: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/staff",
    icon: <LayoutDashboard className="size-4" aria-hidden="true" />,
    active: true,
  },
  {
    label: "Registrations",
    href: "/staff#registrations",
    icon: <Users className="size-4" aria-hidden="true" />,
  },
  {
    label: "Schedule",
    href: "/staff#schedule",
    icon: <Calendar className="size-4" aria-hidden="true" />,
  },
  {
    label: "Homework",
    href: "/staff#homework",
    icon: <BookOpen className="size-4" aria-hidden="true" />,
  },
  {
    label: "Attendance",
    href: "/staff#attendance",
    icon: <CheckSquare className="size-4" aria-hidden="true" />,
  },
  {
    label: "Settings",
    href: "/staff#settings",
    icon: <Settings className="size-4" aria-hidden="true" />,
  },
];

function SignOutForm({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <form
      action="/auth/signout"
      method="post"
      className={fullWidth ? "w-full" : undefined}
    >
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        leadingIcon={<LogOut className="size-4" aria-hidden="true" />}
        className={fullWidth ? "w-full" : undefined}
      >
        Sign Out
      </Button>
    </form>
  );
}

export default function StaffDashboardPage() {
  return (
    <DashboardShell
      variant="staff"
      roleLabel="Staff Console"
      items={STAFF_NAV}
      sidebarFooter={<SignOutForm fullWidth />}
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-eyebrow">Camp Operations</p>
            <h1 className="type-h2 mt-1 text-ink-50">Ingenium Staff Console</h1>
          </div>
          <SignOutForm />
        </div>
      }
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge variant="approved" dot>
              Staff Access Verified
            </StatusBadge>
            <StatusBadge variant="info">Phase 5 · J8 Coming Next</StatusBadge>
          </div>

          <h2 className="type-h3 mt-4 text-ink-50">
            Staff Administration Shell Active
          </h2>
          <p className="type-body mt-2.5 max-w-prose text-ink-300">
            This route is guarded for invite-only staff accounts. Registration
            approvals, CSV exports, subject &amp; session editors, homework
            grading, attendance grids, announcements, and dynamic camp settings
            will be wired here in Job 8.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" size="md" asChild>
              <Link href="/">View Public Site</Link>
            </Button>
          </div>
        </FeaturedCard>

        <GlassCard className="flex items-start gap-4 p-6">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400"
          >
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="font-heading text-lg font-semibold text-ink-50">
              Invite-Only Team Security
            </h3>
            <p className="type-small mt-1 text-ink-300">
              Staff accounts are never self-assigned during public sign-up.
              Additional instructors join exclusively through SHA-256 hashed
              invite tokens created from this console.
            </p>
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
