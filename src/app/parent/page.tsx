import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  ClipboardList,
  Home,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, FeaturedCard, GlassCard, StatusBadge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Parent Dashboard",
  description: "Parent & guardian portal for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

const PARENT_NAV: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/parent",
    icon: <Home className="size-4" aria-hidden="true" />,
    active: true,
  },
  {
    label: "Children",
    href: "/parent#children",
    icon: <Users className="size-4" aria-hidden="true" />,
  },
  {
    label: "Info & Contacts",
    href: "/parent#contacts",
    icon: <ClipboardList className="size-4" aria-hidden="true" />,
  },
  {
    label: "Certificates",
    href: "/parent#certificates",
    icon: <Award className="size-4" aria-hidden="true" />,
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

export default function ParentDashboardPage() {
  return (
    <DashboardShell
      variant="parent"
      roleLabel="Parent Portal"
      items={PARENT_NAV}
      sidebarFooter={<SignOutForm fullWidth />}
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-eyebrow">Parent & Guardian Portal</p>
            <h1 className="type-h2 mt-1 text-ink-50">Family Mission Hub</h1>
          </div>
          <SignOutForm />
        </div>
      }
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge variant="approved" dot>
              Parent Account Protected
            </StatusBadge>
            <StatusBadge variant="info">J7 & J9 Coming Next</StatusBadge>
          </div>

          <h2 className="type-h3 mt-4 text-ink-50">
            Role-Guarded Parent Dashboard Ready
          </h2>
          <p className="type-body mt-2.5 max-w-prose text-ink-300">
            Your parent session is verified and isolated by Row Level Security.
            Student registration, emergency contact editing, child password
            resets, attendance tracking, and completion certificates arrive in
            the next milestones (J7 & J9).
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" size="md" asChild>
              <Link href="/curriculum">View Camp Curriculum</Link>
            </Button>
            <Button variant="secondary" size="md" asChild>
              <Link href="/faq">Parent FAQs</Link>
            </Button>
          </div>
        </FeaturedCard>

        <GlassCard className="flex items-start gap-4 p-6">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400"
          >
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="font-heading text-lg font-semibold text-ink-50">
              Family Privacy Guarantee
            </h3>
            <p className="type-small mt-1 text-ink-300">
              Parents can only view and manage their own registered children.
              Google Classroom codes and live session links appear exclusively
              after staff approval.
            </p>
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
