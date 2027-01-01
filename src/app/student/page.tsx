import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Home,
  LogOut,
  Rocket,
  ShieldCheck,
  Video,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import { Button, FeaturedCard, GlassCard, StatusBadge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Student Mission Control",
  description: "Student dashboard for Ingenium Science Academy.",
  robots: { index: false, follow: false },
};

const STUDENT_NAV: DashboardNavItem[] = [
  {
    label: "Home",
    href: "/student",
    icon: <Home className="size-5" aria-hidden="true" />,
    active: true,
  },
  {
    label: "Homework",
    href: "/student#homework",
    icon: <BookOpen className="size-5" aria-hidden="true" />,
  },
  {
    label: "Badges",
    href: "/student#badges",
    icon: <Award className="size-5" aria-hidden="true" />,
  },
  {
    label: "Recordings",
    href: "/student#recordings",
    icon: <Video className="size-5" aria-hidden="true" />,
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
        size="md"
        leadingIcon={<LogOut className="size-4" aria-hidden="true" />}
        className={fullWidth ? "w-full" : undefined}
      >
        Sign Out
      </Button>
    </form>
  );
}

export default function StudentDashboardPage() {
  return (
    <DashboardShell
      variant="student"
      roleLabel="Mission Control"
      items={STUDENT_NAV}
      sidebarFooter={<SignOutForm fullWidth />}
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-eyebrow">Student Area</p>
            <h1 className="type-h2 mt-1 text-ink-50">
              Welcome to Mission Control!
            </h1>
          </div>
          <SignOutForm />
        </div>
      }
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <FeaturedCard className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge variant="approved" dot>
              Student Portal Active
            </StatusBadge>
            <StatusBadge variant="info">Phase 6 · J10 Coming Next</StatusBadge>
          </div>

          <h2 className="type-h2 mt-4 text-ink-50">
            Ready for Launch, Scientist!
          </h2>
          <p className="mt-3 max-w-prose text-[18px] leading-relaxed text-ink-300">
            Your secure student sign-in is active. Your live Today card, giant
            Join Class button, interactive missions, XP progress ring, badges,
            and class recordings will appear here in the upcoming Student
            Dashboard release (J10–J12).
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="student"
              leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
              asChild
            >
              <Link href="/curriculum">Explore Camp Subjects</Link>
            </Button>
          </div>
        </FeaturedCard>

        <GlassCard className="flex items-start gap-4 p-6">
          <span
            aria-hidden="true"
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400"
          >
            <ShieldCheck className="size-6" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="type-h3 text-ink-50">Safe & Private Access</h3>
            <p className="mt-1.5 text-[18px] leading-relaxed text-ink-300">
              Class links and recordings are only unlocked for approved,
              signed-in students and are never shown on public pages.
            </p>
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
