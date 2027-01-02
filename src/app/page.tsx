import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  Award,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Dna,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Laptop,
  Leaf,
  Magnet,
  Mountain,
  Rocket,
  Sparkles,
  Telescope,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  AuroraGlow,
  Footer,
  Navbar,
  Reveal,
  RevealGroup,
  RevealItem,
  Section,
  Starfield,
  TiltCard,
} from "@/components/layout";
import { FlipCountdown } from "@/components/marketing/flip-countdown";
import { RegistrationCtaBanner } from "@/components/marketing/registration-cta-banner";
import { ScientistQuiz } from "@/components/marketing/scientist-quiz";
import {
  parseTeacherName,
  TeacherPlaceholderBadge,
} from "@/components/marketing/teacher-display";
import { AtomHero } from "@/components/three";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  FeaturedCard,
  GlassCard,
  ProgressBar,
  StatusBadge,
  SubjectPill,
} from "@/components/ui";
import { SUBJECT_ASSETS } from "@/lib/assets";
import { getPublicHomeData } from "@/lib/supabase";
import {
  formatCampDateRange,
  formatCampDateRangeLong,
  formatDayShort,
  getCampLaunchIso,
  SessionTimeRange,
} from "@/lib/time";

const SUBJECT_ICON_MAP: Record<string, LucideIcon> = {
  Dna,
  FlaskConical,
  Magnet,
  Mountain,
  Telescope,
  HeartPulse,
  Atom,
  Bot,
  Leaf,
  Rocket,
};

function getSubjectIcon(iconName: string): LucideIcon {
  return SUBJECT_ICON_MAP[iconName] ?? Atom;
}

function getSubjectAlt(slug: string, title: string): string {
  const asset = SUBJECT_ASSETS.find((item) => item.key === slug);
  return asset?.alt ?? `${title} science illustration`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const TRUST_ITEMS = [
  {
    icon: GraduationCap,
    label: "Grades K–8",
    detail: "Three age-matched divisions",
  },
  {
    icon: Laptop,
    label: "100% Live Online",
    detail: "Interactive daily classes",
  },
  {
    icon: Sparkles,
    label: "Completely Free",
    detail: "No tuition or supply kits",
  },
  {
    icon: Users,
    label: "Student-Led Science",
    detail: "Taught by high school scientists",
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    icon: ClipboardCheck,
    title: "Register",
    description:
      "Parents sign up in minutes, choose a division, and set a kid-friendly student login.",
  },
  {
    number: "02",
    icon: CheckCircle2,
    title: "Get Approved",
    description:
      "Our team reviews each registration and emails your family when your seat is confirmed.",
  },
  {
    number: "03",
    icon: Video,
    title: "Join Class & Classroom",
    description:
      "Students log in for one giant 'Join Class' button (Google Meet) and direct access to Google Classroom.",
  },
  {
    number: "04",
    icon: Award,
    title: "Attendance & Certificate",
    description:
      "Complete homework and quizzes on Google Classroom, track your daily attendance here, and earn your Certificate of Completion.",
  },
] as const;

const FAQ_TEASER_ITEMS = [
  {
    value: "free",
    question: "Is Ingenium Science Academy really free?",
    answer:
      "Yes! Admission is 100% free for every student in grades K–8. There are no registration fees, no supply lists to buy, and no mailed kits required.",
  },
  {
    value: "experiments",
    question: "Do we need lab supplies or hands-on experiment materials?",
    answer:
      "No hands-on experiments are required at home. Every session focuses on interactive visual lessons, live demonstrations, discussions, and optional digital activities on Google Classroom — all your child needs is a computer or tablet with internet access.",
  },
  {
    value: "google",
    question: "Does my child need a Google account to participate?",
    answer:
      "No! A student Google email is completely optional at registration. Every student gets a simple username and password on our website to track attendance, download their Certificate of Completion, and open live Meet and Google Classroom links (families can access Google Classroom with a parent's Google account whenever needed).",
  },
  {
    value: "recordings",
    question: "What if we miss a day? Are sessions recorded?",
    answer:
      "Yes. Live sessions are recorded and posted privately inside your division's Google Classroom for approved students only. Only students with explicit parent photo/recording consent appear on camera.",
  },
] as const;

const DIVISION_ACCENTS = [
  {
    icon: Sparkles,
    color: "#34D399",
    tagline: "Curious beginners & early explorers",
  },
  {
    icon: Compass,
    color: "#38D6F5",
    tagline: "Growing investigators & experimenters",
  },
  {
    icon: Rocket,
    color: "#F5B935",
    tagline: "Deep dives & real-world problem solvers",
  },
] as const;

async function HomeContent() {
  const { settings, divisions, teachers, subjects, totalSeatsLeft } =
    await getPublicHomeData();

  const dateRangeCompact = formatCampDateRange(
    settings.campStartDate,
    settings.campEndDate
  );
  const dateRangeLong = formatCampDateRangeLong(
    settings.campStartDate,
    settings.campEndDate
  );
  const launchIso = getCampLaunchIso(settings.campStartDate);

  const week1Subjects = subjects.filter((s) => s.week === 1);
  const week2Subjects = subjects.filter((s) => s.week === 2);
  const teacherById = new Map(teachers.map((t) => [t.id, t]));

  return (
    <>
      <main className="relative z-10 flex-1">
        {/* ================================================================
            1. HERO BAND (DESIGN.md §9.1)
           ================================================================ */}
        <section className="relative -mt-[72px] overflow-x-clip overflow-y-hidden pt-[calc(72px+2.5rem)] pb-16 sm:pt-[calc(72px+4rem)] sm:pb-24">
          {/* Atmospheric Higgsfield cosmic horizon backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <Image
              src="/images/scenes/home-hero-backdrop.webp"
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              className="object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-space-950/92 via-space-950/60 to-space-950/25" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-space-950 to-transparent" />
          </div>
          <AuroraGlow variant="hero" />

          <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: Headline, CTAs, Countdown */}
            <div className="flex flex-col items-start text-left lg:col-span-7">
              <Reveal>
                <p className="type-eyebrow inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1.5 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-gold-500 shadow-[0_0_8px_rgba(245,185,53,0.9)]"
                  />
                  <span>Virtual Science Camp · {dateRangeCompact}</span>
                </p>
              </Reveal>

              <Reveal delay={0.07}>
                <h1 className="type-display mt-5 text-ink-50">
                  Explore the{" "}
                  <span className="text-gold-gradient">Universe</span> of
                  Science.
                </h1>
              </Reveal>

              <Reveal delay={0.14}>
                <p className="type-body-lg mt-5 max-w-xl text-ink-300">
                  {subjects.length} days. {subjects.length} subjects. 100% live
                  online — free for grades K–8 and taught by passionate high
                  school student scientists.
                </p>
              </Reveal>

              <Reveal delay={0.2}>
                <RegistrationCtaBanner
                  variant="hero"
                  settings={settings}
                  totalSeatsLeft={totalSeatsLeft}
                  className="mt-8"
                />
              </Reveal>

              <Reveal delay={0.26}>
                <FlipCountdown
                  targetIso={launchIso}
                  label="to camp launch"
                  className="mt-8"
                />
              </Reveal>
            </div>

            {/* Right: Interactive 3D Atom Hero (lazy-loaded with static fallback) */}
            <div className="lg:col-span-5">
              <AtomHero />
            </div>
          </div>
        </section>

        {/* ================================================================
            2. TRUST STRIP
           ================================================================ */}
        <Section spacing="compact" aria-label="Camp highlights">
          <Reveal>
            <div className="grid grid-cols-1 gap-4 rounded-2xl p-5 shadow-glow-sm glass-panel sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:p-6">
              {TRUST_ITEMS.map(({ icon: Icon, label, detail }) => (
                <div key={label} className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/12 text-cyan-400"
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-semibold text-ink-50 sm:text-base">
                      {label}
                    </p>
                    <p className="text-xs text-ink-300 sm:text-sm">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>

        {/* ================================================================
            3. HOW IT WORKS (4 Orbs Connected by an Orbit Line)
           ================================================================ */}
        <Section
          id="how-it-works"
          spacing="default"
          backdrop={{
            src: "/images/scenes/bg-how-it-works.webp",
            imageClassName: "opacity-55",
            parallax: 36,
          }}
        >
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="type-eyebrow">Mission Flight Plan</p>
              <h2 className="type-h2 mt-3 text-ink-50">How Camp Works</h2>
              <p className="type-body mx-auto mt-3 max-w-prose text-ink-300">
                Simple and organized for parents, exciting and effortless for
                kids from day one.
              </p>
            </div>
          </Reveal>

          <div className="relative mt-12">
            {/* Horizontal orbit connector on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-9 right-12 left-12 hidden h-0.5 bg-gradient-to-r from-cyan-400/40 via-gold-500/60 to-cyan-400/40 lg:block"
            />

            <RevealGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map(
                ({ number, icon: Icon, title, description }) => (
                  <RevealItem key={number}>
                    <GlassCard className="relative flex h-full flex-col items-start p-6">
                      <div className="mb-5 flex items-center gap-3">
                        <span className="type-num relative z-10 inline-flex size-12 items-center justify-center rounded-full border border-gold-500/50 bg-space-900 text-base text-gold-400 shadow-glow-gold">
                          {number}
                        </span>
                        <span
                          aria-hidden="true"
                          className="inline-flex size-9 items-center justify-center rounded-xl bg-cyan-400/12 text-cyan-400"
                        >
                          <Icon className="size-4" strokeWidth={1.75} />
                        </span>
                      </div>
                      <h3 className="type-h3 text-ink-50">{title}</h3>
                      <p className="type-small mt-2.5 text-ink-300">
                        {description}
                      </p>
                    </GlassCard>
                  </RevealItem>
                )
              )}
            </RevealGroup>
          </div>
        </Section>

        {/* ================================================================
            4. TWO WEEKS, TWO MISSIONS (Discover -> Apply)
           ================================================================ */}
        <Section
          id="two-weeks"
          aurora
          spacing="default"
          backdrop={{
            src: "/images/scenes/bg-two-weeks.webp",
            imageClassName: "opacity-65",
            parallax: 44,
          }}
        >
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="type-eyebrow">Two Weeks, Two Missions</p>
              <h2 className="type-h2 mt-3 text-ink-50">
                First <span className="text-gold-gradient">Discover</span> the
                Science. Then Apply It.
              </h2>
              <p className="type-body mx-auto mt-3 max-w-prose text-ink-300">
                Every core science in Week 1 pairs directly with its real-world
                breakthrough in Week 2 — connecting classroom curiosity to how
                scientists change the world.
              </p>
            </div>
          </Reveal>

          <RevealGroup className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Week 1 · Discover */}
            <RevealItem>
              <FeaturedCard className="flex h-full flex-col justify-between p-7 sm:p-8">
                <div>
                  <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-cyan-400/20 bg-space-950/80">
                    <Image
                      src="/images/scenes/week-discover.webp"
                      alt="Brushed-gold compass, glowing glass prism refracting cyan light, and orbital rings representing Week 1 Discover"
                      fill
                      sizes="(max-width: 1024px) 100vw, 520px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge variant="info" dot>
                      Week 1 · Discover
                    </StatusBadge>
                    <span className="text-xs font-medium text-ink-300">
                      Days 1–5
                    </span>
                  </div>
                  <h3 className="type-h3 mt-4 text-ink-50">
                    Learn the Core Foundations
                  </h3>
                  <p className="type-body mt-2.5 text-ink-300">
                    Dive into how living cells, molecules, forces, Earth&apos;s
                    crust, and distant planets work through vivid visual
                    lessons.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {week1Subjects.map((subject) => {
                    const Icon = getSubjectIcon(subject.icon_name);
                    return (
                      <SubjectPill
                        key={subject.id}
                        accentColor={subject.accent_color}
                        icon={<Icon className="size-3.5" aria-hidden="true" />}
                      >
                        {subject.title}
                      </SubjectPill>
                    );
                  })}
                </div>
              </FeaturedCard>
            </RevealItem>

            {/* Week 2 · Apply */}
            <RevealItem>
              <FeaturedCard className="flex h-full flex-col justify-between p-7 sm:p-8">
                <div>
                  <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gold-500/25 bg-space-950/80">
                    <Image
                      src="/images/scenes/week-apply.webp"
                      alt="Miniature orbital research satellite and golden innovation beacon above Earth representing Week 2 Apply"
                      fill
                      sizes="(max-width: 1024px) 100vw, 520px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge variant="gold" dot>
                      Week 2 · Apply
                    </StatusBadge>
                    <span className="text-xs font-medium text-ink-300">
                      Days 6–10
                    </span>
                  </div>
                  <h3 className="type-h3 mt-4 text-ink-50">
                    See Science Change the World
                  </h3>
                  <p className="type-body mt-2.5 text-ink-300">
                    Watch each Week 1 foundation transform into modern medicine,
                    materials, robotics, climate solutions, and space missions.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {week2Subjects.map((subject) => {
                    const Icon = getSubjectIcon(subject.icon_name);
                    return (
                      <SubjectPill
                        key={subject.id}
                        accentColor={subject.accent_color}
                        icon={<Icon className="size-3.5" aria-hidden="true" />}
                      >
                        {subject.title}
                      </SubjectPill>
                    );
                  })}
                </div>
              </FeaturedCard>
            </RevealItem>
          </RevealGroup>
        </Section>

        {/* ================================================================
            5. SUBJECTS PREVIEW (Blueprint Grid)
           ================================================================ */}
        <Section id="subjects" blueprint spacing="default">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-eyebrow">10-Day Lineup</p>
                <h2 className="type-h2 mt-2 text-ink-50">
                  Ten Days of Cosmic Discovery
                </h2>
              </div>

              <Button
                variant="secondary"
                size="md"
                trailingIcon={
                  <ArrowRight className="size-4" aria-hidden="true" />
                }
                asChild
              >
                <Link href="/curriculum">Explore Interactive Timeline</Link>
              </Button>
            </div>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {subjects.map((subject) => {
              const Icon = getSubjectIcon(subject.icon_name);
              const teacher = subject.teacher_id
                ? teacherById.get(subject.teacher_id)
                : null;
              return (
                <RevealItem key={subject.id}>
                  <TiltCard className="h-full">
                    <GlassCard className="relative flex h-full flex-col overflow-hidden p-5">
                      {/* 4px subject-accent top bar per DESIGN.md §8 */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1"
                        style={{ backgroundColor: subject.accent_color }}
                      />

                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/10 bg-space-900/75 px-2.5 py-0.5 text-[11px] font-semibold text-ink-300">
                          Day {subject.day_number} ·{" "}
                          {formatDayShort(subject.date)}
                        </span>
                      </div>

                      {/* Nano Banana WebP for ready subjects; accent icon tile for pending Week 2 */}
                      <div className="my-4 flex h-24 items-center justify-center">
                        {subject.image_url ? (
                          <Image
                            src={subject.image_url}
                            alt={getSubjectAlt(subject.slug, subject.title)}
                            width={96}
                            height={96}
                            className="h-24 w-24 object-contain drop-shadow-[0_10px_20px_rgba(6,11,31,0.55)]"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex size-16 items-center justify-center rounded-2xl border border-white/10"
                            style={{
                              backgroundColor: `${subject.accent_color}20`,
                              color: subject.accent_color,
                              boxShadow: `0 0 24px ${subject.accent_color}26`,
                            }}
                          >
                            <Icon className="size-8" strokeWidth={1.75} />
                          </span>
                        )}
                      </div>

                      <div className="mt-auto">
                        <p
                          className="text-[11px] font-semibold tracking-[0.1em] uppercase"
                          style={{ color: subject.accent_color }}
                        >
                          Week {subject.week} ·{" "}
                          {subject.week === 1 ? "Discover" : "Apply"}
                        </p>
                        <h3 className="mt-1 font-heading text-lg font-semibold text-ink-50">
                          {subject.title}
                        </h3>
                        {teacher && (
                          <p className="mt-2 text-xs text-ink-300">
                            with {parseTeacherName(teacher.name).displayName}
                          </p>
                        )}
                      </div>
                    </GlassCard>
                  </TiltCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>

        {/* ================================================================
            6. CHOOSE YOUR DIVISION (Live Seats + ET & Local Time)
           ================================================================ */}
        <Section
          id="divisions"
          spacing="default"
          backdrop={{
            src: "/images/scenes/bg-divisions.webp",
            position: "bottom",
            imageClassName: "opacity-70",
            parallax: 28,
          }}
        >
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="type-eyebrow">Age-Matched Cohorts</p>
              <h2 className="type-h2 mt-3 text-ink-50">Choose Your Division</h2>
              <p className="type-body mx-auto mt-3 max-w-prose text-ink-300">
                All three divisions explore the same exciting subject each day —
                tailored to their age level with dedicated live session times.
              </p>
            </div>
          </Reveal>

          <RevealGroup className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {divisions.map((division, idx) => {
              const style =
                DIVISION_ACCENTS[idx % DIVISION_ACCENTS.length] ??
                DIVISION_ACCENTS[0];
              const DivIcon = style.icon;
              const seatTone =
                division.seats_left <= 0
                  ? "danger"
                  : division.seats_left <= 5
                    ? "warning"
                    : "cyan";

              return (
                <RevealItem key={division.id}>
                  <GlassCard className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className="inline-flex size-12 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${style.color}20`,
                            color: style.color,
                          }}
                        >
                          <DivIcon className="size-6" strokeWidth={1.75} />
                        </span>
                        <StatusBadge
                          variant={
                            division.seats_left > 0 ? "approved" : "waitlist"
                          }
                        >
                          {division.recommended_grades}
                        </StatusBadge>
                      </div>

                      <h3 className="type-h3 mt-5 text-ink-50">
                        {division.name}
                      </h3>
                      <p className="type-small mt-1.5 text-ink-300">
                        {style.tagline}
                      </p>

                      {division.sampleSession && (
                        <div className="mt-4 rounded-xl border border-white/8 bg-space-900/70 px-3.5 py-2.5 text-sm text-ink-50">
                          <SessionTimeRange
                            startsAt={division.sampleSession.starts_at}
                            endsAt={division.sampleSession.ends_at}
                            campTimeZone={settings.timezone}
                            showIcon
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-6">
                      <ProgressBar
                        value={division.seats_left}
                        max={division.capacity}
                        label="Seats remaining"
                        valueLabel={`${division.seats_left} of ${division.capacity} open`}
                        tone={seatTone}
                        size="md"
                      />
                    </div>
                  </GlassCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>

        {/* ================================================================
            7. INTERACTIVE "WHICH SCIENTIST ARE YOU?" QUIZ
           ================================================================ */}
        <Section
          id="scientist-quiz"
          aurora
          spacing="default"
          backdrop={{
            src: "/images/scenes/bg-scientist-quiz.webp",
            imageClassName: "opacity-65",
            parallax: 42,
          }}
        >
          <Reveal>
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="type-eyebrow">For Young Explorers</p>
              <h2 className="type-h2 mt-3 text-ink-50">
                Which <span className="text-gold-gradient">Scientist</span> Are
                You?
              </h2>
              <p className="type-body mx-auto mt-3 max-w-prose text-ink-300">
                Answer 5 quick questions to discover your science superpower and
                see which camp day you&apos;ll love most!
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ScientistQuiz />
          </Reveal>
        </Section>

        {/* ================================================================
            8. MEET THE TEAM (4 TiltCards with Gold-Ring Avatars)
           ================================================================ */}
        <Section id="team" blueprint spacing="default">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-eyebrow">Student-Led Mentors</p>
                <h2 className="type-h2 mt-2 text-ink-50">Meet the Team</h2>
                <p className="type-body mt-2 max-w-xl text-ink-300">
                  Founded and taught by passionate high school student
                  scientists dedicated to making STEM welcoming and fun.
                </p>
              </div>

              <Button
                variant="secondary"
                size="md"
                trailingIcon={
                  <ArrowRight className="size-4" aria-hidden="true" />
                }
                asChild
              >
                <Link href="/about">Our Story & Full Bios</Link>
              </Button>
            </div>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.map((teacher) => {
              const teacherInfo = parseTeacherName(teacher.name);
              return (
                <RevealItem key={teacher.id}>
                  <TiltCard className="h-full">
                    <GlassCard className="flex h-full flex-col items-center p-6 text-center">
                      <Avatar size="xl" goldRing>
                        {teacher.photo_url && (
                          <AvatarImage
                            src={teacher.photo_url}
                            alt={teacherInfo.displayName}
                          />
                        )}
                        <AvatarFallback>
                          {getInitials(teacherInfo.displayName)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                        <h3 className="font-heading text-lg font-semibold text-ink-50">
                          {teacherInfo.displayName}
                        </h3>
                        {teacherInfo.isPlaceholder && (
                          <TeacherPlaceholderBadge />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold tracking-[0.06em] text-cyan-400 uppercase">
                        {teacher.role_title}
                      </p>

                      <p className="type-small mt-3 line-clamp-3 text-ink-300">
                        {teacher.bio}
                      </p>

                      {teacher.subjects.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-1.5 pt-2">
                          {teacher.subjects.map((subj) => (
                            <SubjectPill
                              key={subj.id}
                              accentColor={subj.accent_color}
                            >
                              {subj.title}
                            </SubjectPill>
                          ))}
                        </div>
                      )}
                    </GlassCard>
                  </TiltCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>

        {/* ================================================================
            9. FAQ TEASER (4 Top Parent Questions)
           ================================================================ */}
        <Section id="faq-teaser" spacing="default">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <div className="text-center">
                <p className="type-eyebrow">Parent Quick Answers</p>
                <h2 className="type-h2 mt-3 text-ink-50">
                  Frequently Asked Questions
                </h2>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <Accordion
                type="single"
                collapsible
                defaultValue="free"
                className="mt-10"
              >
                {FAQ_TEASER_ITEMS.map((item) => (
                  <AccordionItem key={item.value} value={item.value}>
                    <AccordionTrigger>{item.question}</AccordionTrigger>
                    <AccordionContent>{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-8 flex justify-center">
                <Button
                  variant="secondary"
                  size="md"
                  trailingIcon={
                    <ArrowRight className="size-4" aria-hidden="true" />
                  }
                  asChild
                >
                  <Link href="/faq">See all FAQs</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </Section>

        {/* ================================================================
            10. FINAL CTA BAND (Aurora Glow + Donate Link)
           ================================================================ */}
        <Section id="ready-for-launch" aurora spacing="default">
          <Reveal>
            <FeaturedCard
              className="mx-auto max-w-4xl px-6 py-12 text-center sm:px-12 sm:py-16"
              backdrop={
                <>
                  <Image
                    src="/images/scenes/launch-cta-backdrop.webp"
                    alt=""
                    fill
                    loading="eager"
                    decoding="async"
                    sizes="(max-width: 896px) 100vw, 896px"
                    className="object-cover object-right opacity-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-space-950/88 via-space-950/72 to-space-950/45" />
                </>
              }
            >
              <p className="type-eyebrow">{dateRangeLong}</p>
              <h2 className="type-h1 mt-3 text-ink-50">
                Ready for <span className="text-gold-gradient">launch?</span>
              </h2>
              <p className="type-body-lg mx-auto mt-4 max-w-xl text-ink-300">
                Reserve your young scientist&apos;s spot at {settings.campName}{" "}
                and get ready for two unforgettable weeks of live discovery.
              </p>

              <RegistrationCtaBanner
                variant="band"
                settings={settings}
                totalSeatsLeft={totalSeatsLeft}
                className="mt-8"
              />
            </FeaturedCard>
          </Reveal>
        </Section>
      </main>

      <Footer
        contactEmail={settings.contactEmail}
        copyright={`© ${settings.campYear} ${settings.campName}. All rights reserved.`}
      />
    </>
  );
}

function HomeFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <section className="relative -mt-[72px] pt-[calc(72px+4rem)] pb-24">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
            <div className="h-7 w-56 animate-pulse rounded-full bg-space-800/80" />
            <div className="mt-6 h-16 w-full max-w-2xl animate-pulse rounded-2xl bg-space-800/70" />
            <div className="mt-4 h-20 w-full max-w-xl animate-pulse rounded-2xl bg-space-800/50" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-space-950 text-ink-50">
      <Starfield />
      <Navbar />
      <Suspense fallback={<HomeFallback />}>
        <HomeContent />
      </Suspense>
    </div>
  );
}
