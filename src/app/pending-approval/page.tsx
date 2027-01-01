import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { AuroraGlow, Footer, Navbar, Starfield } from "@/components/layout";
import { Button, FeaturedCard, StatusBadge } from "@/components/ui";
import { getIllustrationAsset } from "@/lib/assets";

export const metadata: Metadata = {
  title: "Application Under Review",
  description:
    "Your Ingenium Science Academy student registration is being reviewed by our team.",
  robots: { index: false, follow: false },
};

const ASTRONAUT_ART = getIllustrationAsset("astronaut-empty-homework");

const REVIEW_STEPS = [
  {
    icon: CheckCircle2,
    title: "Parent consent & registration received",
    detail: "Your student profile and guardian consent are safely on file.",
    status: "complete" as const,
  },
  {
    icon: Clock,
    title: "Staff review & seat confirmation",
    detail:
      "Our camp team checks division placement and approves registrations quickly.",
    status: "current" as const,
  },
  {
    icon: Mail,
    title: "Welcome email & class access unlocked",
    detail:
      "Once approved, we email your parent and unlock your Join Class dashboard.",
    status: "upcoming" as const,
  },
] as const;

export default function PendingApprovalPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-space-950 text-ink-50">
      <Starfield />
      <Navbar />

      <main className="relative z-10 -mt-[72px] flex flex-1 items-center justify-center overflow-x-clip px-4 pt-[calc(72px+3.5rem)] pb-16 sm:px-6">
        <AuroraGlow variant="hero" />

        <FeaturedCard className="relative z-10 mx-auto w-full max-w-2xl px-6 py-10 text-center sm:px-10 sm:py-12">
          <div className="mx-auto flex justify-center">
            <Image
              src={ASTRONAUT_ART.src}
              alt={ASTRONAUT_ART.alt}
              width={200}
              height={200}
              priority
              className="h-44 w-44 object-contain drop-shadow-[0_14px_32px_rgba(6,11,31,0.65)] sm:h-48 sm:w-48"
            />
          </div>

          <div className="mt-4 flex justify-center">
            <StatusBadge variant="pending" dot>
              Pending Staff Approval
            </StatusBadge>
          </div>

          <h1 className="type-h1 mt-4 text-ink-50">
            Your application is{" "}
            <span className="text-gold-gradient">under review!</span>
          </h1>

          <p className="type-body-lg mx-auto mt-3 max-w-xl text-ink-300">
            Sit tight, scientist — our team is reviewing your registration. As
            soon as your seat is approved, your Mission Control dashboard and
            live class links will unlock automatically.
          </p>

          {/* Friendly 3-step review checklist */}
          <ol
            aria-label="Approval checklist"
            className="mt-8 space-y-3 text-left"
          >
            {REVIEW_STEPS.map(({ icon: Icon, title, detail, status }) => (
              <li
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-space-900/70 p-4"
              >
                <span
                  aria-hidden="true"
                  className={
                    status === "complete"
                      ? "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success"
                      : status === "current"
                        ? "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400"
                        : "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/12 text-cyan-400"
                  }
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-base font-semibold text-ink-50">
                    {title}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-300">{detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/8 px-4 py-2.5 text-xs text-ink-300 sm:text-sm">
            <ShieldCheck
              className="size-4 shrink-0 text-cyan-400"
              aria-hidden="true"
            />
            <span>
              To keep kids safe, Google Meet and Classroom links are only shared
              after staff approval.
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="lg"
              leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
              asChild
            >
              <Link href="/">Return to base</Link>
            </Button>

            <form action="/auth/signout" method="post">
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                leadingIcon={<LogOut className="size-4" aria-hidden="true" />}
              >
                Sign Out
              </Button>
            </form>
          </div>
        </FeaturedCard>
      </main>

      <Footer />
    </div>
  );
}
