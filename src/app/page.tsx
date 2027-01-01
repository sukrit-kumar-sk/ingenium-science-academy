import Link from "next/link";
import {
  ArrowRight,
  Atom,
  Compass,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AuroraGlow,
  BrandLogo,
  Footer,
  Navbar,
  Reveal,
  RevealGroup,
  RevealItem,
  Section,
  Starfield,
  TiltCard,
} from "@/components/layout";
import { Button, FeaturedCard, GlassCard, StatusBadge } from "@/components/ui";

const missionPillars = [
  {
    icon: Atom,
    eyebrow: "Discover",
    title: "Built for Curious Minds",
    description:
      "Clear explanations, visual discovery, and joyful interactive tools designed to welcome grades K–8.",
    accentClass: "bg-cyan-400/15 text-cyan-400",
  },
  {
    icon: Compass,
    eyebrow: "Apply",
    title: "Real-World Thinking",
    description:
      "Connecting big scientific ideas to medicine, robotics, climate, materials, and space exploration.",
    accentClass: "bg-gold-500/15 text-gold-400",
  },
  {
    icon: ShieldCheck,
    eyebrow: "Safe & Organized",
    title: "Mission Control for Families",
    description:
      "Privacy-first portals, clear parent visibility, and kid-friendly navigation that makes joining class effortless.",
    accentClass: "bg-success/15 text-success",
  },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-space-950 text-ink-50">
      <Starfield />

      <Navbar />

      <main className="relative z-10 flex-1">
        {/* Hero Band — pulled up behind the 72px sticky transparent navbar */}
        <section className="relative -mt-[72px] overflow-x-clip pt-[calc(72px+4rem)] pb-20 sm:pt-[calc(72px+6rem)] sm:pb-28">
          <AuroraGlow variant="hero" />

          <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 text-center sm:px-6">
            <Reveal>
              <StatusBadge variant="info" dot className="mb-6">
                Mission Control · Design System Ready
              </StatusBadge>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="type-display mx-auto max-w-4xl text-ink-50">
                Explore the <span className="text-gold-gradient">Universe</span>{" "}
                of Science.
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="type-body-lg mx-auto mt-6 max-w-prose text-ink-300">
                Ingenium Science Academy is preparing for launch — a live
                virtual science camp designed to feel trustworthy for parents
                and unforgettable for young explorers.
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
                  asChild
                >
                  <a href="#mission-pillars">Explore Mission Overview</a>
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  trailingIcon={
                    <ArrowRight className="size-4" aria-hidden="true" />
                  }
                  asChild
                >
                  <a href="#launch-status">Platform Status</a>
                </Button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Pillars Band with Blueprint Grid */}
        <Section id="mission-pillars" blueprint spacing="default">
          <Reveal>
            <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
              <p className="type-eyebrow">Academy Experience</p>
              <h2 className="type-h2 mt-3 text-ink-50">
                Designed Like NASA Mission Control for Young Scientists
              </h2>
              <p className="type-body mt-4 max-w-prose text-ink-300">
                Every interface, interaction, and learning moment balances
                clarity for families with wonder and momentum for students.
              </p>
            </div>
          </Reveal>

          <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {missionPillars.map(
              ({ icon: Icon, eyebrow, title, description, accentClass }) => (
                <RevealItem key={title}>
                  <TiltCard className="h-full">
                    <GlassCard className="flex h-full flex-col justify-between p-6">
                      <div>
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <span
                            aria-hidden="true"
                            className={`inline-flex size-12 items-center justify-center rounded-xl ${accentClass}`}
                          >
                            <Icon className="size-6" strokeWidth={1.75} />
                          </span>
                          <span className="font-sans text-xs font-semibold tracking-[0.12em] text-cyan-400 uppercase">
                            {eyebrow}
                          </span>
                        </div>

                        <h3 className="type-h3 text-ink-50">{title}</h3>
                        <p className="type-body mt-3 text-ink-300">
                          {description}
                        </p>
                      </div>
                    </GlassCard>
                  </TiltCard>
                </RevealItem>
              )
            )}
          </RevealGroup>
        </Section>

        {/* Launch Readiness Featured Card */}
        <Section id="launch-status" aurora spacing="default">
          <Reveal>
            <FeaturedCard className="mx-auto max-w-4xl p-8 sm:p-10">
              <div className="flex flex-col items-center gap-8 text-center md:flex-row md:justify-between md:text-left">
                <div className="flex flex-col items-center gap-4 md:items-start">
                  <BrandLogo
                    variant="stacked"
                    size="sm"
                    className="md:hidden"
                  />
                  <BrandLogo
                    variant="horizontal"
                    size="md"
                    className="hidden md:inline-flex"
                  />
                  <div className="flex items-center gap-2 text-sm font-medium text-gold-400">
                    <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                    <span>Foundation & Design System Active</span>
                  </div>
                  <p className="max-w-xl text-base leading-relaxed text-ink-300">
                    Full dynamic curriculum, live division seats, parent
                    registration, and student Mission Control dashboards are
                    launching next — all powered by live settings with zero
                    hard-coded camp details.
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                  <Button variant="primary" size="md" asChild>
                    <Link href="/register">Registration Preview</Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/contact">Contact Team</Link>
                  </Button>
                </div>
              </div>
            </FeaturedCard>
          </Reveal>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
