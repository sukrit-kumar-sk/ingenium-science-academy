import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  Globe,
  GraduationCap,
  Laptop,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  Footer,
  Navbar,
  Reveal,
  RevealGroup,
  RevealItem,
  Section,
  Starfield,
  TiltCard,
} from "@/components/layout";
import { RegistrationCtaBanner } from "@/components/marketing/registration-cta-banner";
import {
  parseTeacherName,
  TeacherPlaceholderBadge,
} from "@/components/marketing/teacher-display";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  FeaturedCard,
  GlassCard,
  StatusBadge,
  SubjectPill,
} from "@/components/ui";
import { getPublicHomeData } from "@/lib/supabase";
import { formatCampDateRange, formatCampDateRangeLong } from "@/lib/time";

export const metadata: Metadata = {
  title: "About & Team",
  description:
    "Meet the passionate high school student instructors behind Ingenium Science Academy—a free, live virtual science summer camp for grades K–8.",
  openGraph: {
    title: "About & Team | Ingenium Science Academy",
    description:
      "Built by students, for students. Learn our story, values, instructors, and how our safe virtual science camp works.",
    images: ["/images/og-image.png"],
  },
};

function getInitials(name: string): string {
  const cleaned = name.replace(/\s*\(.*?\)\s*/g, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const CORE_VALUES = [
  {
    title: "Curiosity First",
    description:
      "We celebrate big questions, wild hypotheses, and the spark of wonder that turns everyday observations into real scientific inquiry.",
    icon: Sparkles,
    accentClass: "bg-gold-500/15 text-gold-400 border-gold-500/30",
  },
  {
    title: "Real-World Thinking",
    description:
      "Every Week 1 Discover topic pairs directly with a Week 2 Apply mission—showing kids how science improves medicine, robotics, climate, and spaceflight.",
    icon: Globe,
    accentClass: "bg-cyan-400/15 text-cyan-400 border-cyan-400/30",
  },
  {
    title: "Safe & Welcoming",
    description:
      "Designed for parents' peace of mind: staff-approved rosters, private class links, optional cameras, and encouraging moderation in every session.",
    icon: ShieldCheck,
    accentClass: "bg-success/15 text-success border-success/30",
  },
] as const;

const VIRTUAL_CAMP_STEPS = [
  {
    step: "01",
    title: "Parent Registers & Staff Approve",
    description:
      "Parents register one or more children with consent, choose a grade-matched division, and create a simple student username and password. Our staff review every registration before accounts activate.",
    icon: CheckCircle2,
  },
  {
    step: "02",
    title: "Join Safely via Student Dashboard",
    description:
      "Approved students log in to see today's session, tap one big Join Class button for Google Meet, open Google Classroom, and check their attendance. Class links are never exposed publicly, and a student Google email is always optional.",
    icon: Video,
  },
  {
    step: "03",
    title: "Learn on Google Classroom & Earn Your Certificate",
    description:
      "All homework, quizzes, class materials, instructor feedback, and private session recordings live in Google Classroom (zero lab supplies or kits needed!). Right on the website, students track their attendance and unlock a personalized Certificate of Completion.",
    icon: Award,
  },
] as const;

async function AboutContent() {
  const { settings, teachers, divisions, totalCapacity, totalSeatsLeft } =
    await getPublicHomeData();

  const campDatesShort = formatCampDateRange(
    settings.campStartDate,
    settings.campEndDate
  );
  const campDatesLong = formatCampDateRangeLong(
    settings.campStartDate,
    settings.campEndDate
  );

  return (
    <>
      <main className="relative z-10 flex-1">
        {/* Mission Hero (DESIGN.md §9.2) */}
        <Section spacing="hero" aurora>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <p className="type-eyebrow">About {settings.campName}</p>
                <StatusBadge variant="info">{campDatesShort}</StatusBadge>
              </div>

              <h1 className="type-display text-ink-50">
                Built by students,{" "}
                <span className="text-gold-gradient">for students.</span>
              </h1>

              <p className="type-body-lg max-w-prose text-ink-300">
                {settings.campName} was founded and is taught by high school
                students who are passionate about science and dedicated to
                sparking curiosity in younger learners. Across two unforgettable
                weeks, kids in grades K–8 explore ten big branches of
                science—100% live online and completely free.
              </p>

              <div className="pt-1">
                <RegistrationCtaBanner
                  settings={settings}
                  totalSeatsLeft={totalSeatsLeft}
                  variant="hero"
                  secondaryHref="/curriculum"
                  secondaryLabel="Explore the 10-Day Curriculum"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <FeaturedCard className="p-6 sm:p-8">
                <div className="relative flex flex-col items-center gap-5 text-center">
                  <div className="relative flex aspect-square w-full max-w-[300px] items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute inset-4 rounded-full bg-cyan-400/15 blur-2xl"
                    />
                    <Image
                      src="/images/scenes/about-hero-observatory.webp"
                      alt="Stylized futuristic gold and cyan space-science observatory dome with telescope dish under a violet nebula"
                      width={340}
                      height={340}
                      preload
                      className="relative z-10 h-auto w-full rounded-2xl object-cover drop-shadow-[0_14px_32px_rgba(6,11,31,0.75)]"
                    />
                  </div>

                  <div className="grid w-full grid-cols-3 gap-2 border-t border-white/10 pt-4">
                    <div className="rounded-xl bg-space-900/65 px-2 py-2.5">
                      <p className="type-num text-xl text-gold-400">10</p>
                      <p className="mt-1 text-[11px] font-medium text-ink-300">
                        Live Days
                      </p>
                    </div>
                    <div className="rounded-xl bg-space-900/65 px-2 py-2.5">
                      <p className="type-num text-xl text-cyan-400">
                        {divisions.length}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-ink-300">
                        Divisions
                      </p>
                    </div>
                    <div className="rounded-xl bg-space-900/65 px-2 py-2.5">
                      <p className="type-num text-xl text-success">Free</p>
                      <p className="mt-1 text-[11px] font-medium text-ink-300">
                        All Families
                      </p>
                    </div>
                  </div>
                </div>
              </FeaturedCard>
            </div>
          </div>
        </Section>

        {/* Why We Started Ingenium (2-column story) */}
        <Section spacing="default" reveal>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <p className="type-eyebrow">Our Story</p>
              <h2 className="type-h2 text-ink-50">
                Why we started {settings.campName}
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-ink-300">
                <p>
                  Too many kids only meet science as vocabulary lists to
                  memorize—never seeing how biology connects to life-saving
                  medicine, or how physics guides rovers across Mars. As high
                  schoolers who fell in love with STEM through clubs,
                  competitions, and curious mentors, we wanted to build the
                  summer camp we wished existed when we were in elementary and
                  middle school.
                </p>
                <p>
                  That&apos;s why {settings.campName} splits into two purposeful
                  weeks:{" "}
                  <strong className="text-ink-50">Week 1 (Discover)</strong>{" "}
                  introduces the core foundations of science, and{" "}
                  <strong className="text-ink-50">Week 2 (Apply)</strong>{" "}
                  connects each topic directly to real-world innovations shaping
                  the future.
                </p>
                <p>
                  To make camp welcoming for every family, admission is 100%
                  free and there are{" "}
                  <strong className="text-ink-50">
                    no hands-on lab supplies or mailed kits required
                  </strong>
                  . Every session runs live online with interactive visuals,
                  thought experiments, lively Q&amp;A, and optional activities
                  on Google Classroom.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GlassCard className="space-y-5 p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                    <Compass className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                      Camp Snapshot
                    </p>
                    <h3 className="font-heading text-lg font-bold text-ink-50">
                      Season {settings.campYear} Mission Profile
                    </h3>
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm text-ink-300">
                  <li className="flex items-start gap-3">
                    <BookOpenCheck
                      className="mt-0.5 size-4 shrink-0 text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-ink-50">Dates:</strong>{" "}
                      {campDatesLong} (10 weekdays)
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <GraduationCap
                      className="mt-0.5 size-4 shrink-0 text-gold-400"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-ink-50">Divisions:</strong>{" "}
                      {divisions
                        .map((d) => `${d.name} (${d.recommended_grades})`)
                        .join(" · ")}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Users
                      className="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-ink-50">Small-group feel:</strong>{" "}
                      Up to {totalCapacity} total seats across{" "}
                      {divisions.length} grade tracks so every student can ask
                      questions
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Laptop
                      className="mt-0.5 size-4 shrink-0 text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-ink-50">
                        Zero supply stress:
                      </strong>{" "}
                      No experiments at home, no supply lists, and student
                      Google accounts are optional
                    </span>
                  </li>
                </ul>
              </GlassCard>
            </div>
          </div>
        </Section>

        {/* Values (3 icon cards) */}
        <Section spacing="default" aurora>
          <Reveal>
            <div className="mb-10 max-w-2xl space-y-3">
              <p className="type-eyebrow">What Guides Us</p>
              <h2 className="type-h2 text-ink-50">Our Three Core Values</h2>
              <p className="text-base text-ink-300">
                Every lesson, Google Classroom activity, and live discussion is
                built around making science joyful, meaningful, and safe.
              </p>
            </div>
          </Reveal>

          <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {CORE_VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <RevealItem key={value.title}>
                  <GlassCard interactive className="flex h-full flex-col gap-4">
                    <div
                      className={`flex size-12 items-center justify-center rounded-xl border ${value.accentClass}`}
                    >
                      <Icon
                        className="size-6"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="type-h3 text-ink-50">{value.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-300">
                      {value.description}
                    </p>
                  </GlassCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>

        {/* Meet the Team (4 TiltCard profile cards from DB) */}
        <Section spacing="default" id="team">
          <Reveal>
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <p className="type-eyebrow">Meet the Instructors</p>
                <h2 className="type-h2 text-ink-50">
                  Student Scientists Leading Every Mission
                </h2>
                <p className="text-base text-ink-300">
                  Our high school instructors lead live sessions, share
                  assignments, quizzes, recordings, and encouraging feedback on
                  Google Classroom, and bring their favorite subjects to life.
                </p>
              </div>
              <StatusBadge variant="gold">
                {teachers.length} Instructors · Student-Led
              </StatusBadge>
            </div>
          </Reveal>

          <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {teachers.map((teacher) => {
              const teacherInfo = parseTeacherName(teacher.name);
              return (
                <RevealItem key={teacher.id}>
                  <TiltCard className="h-full">
                    <GlassCard
                      interactive
                      className="flex h-full flex-col gap-5 p-6 sm:p-7"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Avatar size="xl" goldRing>
                          {teacher.photo_url ? (
                            <AvatarImage
                              src={teacher.photo_url}
                              alt={`${teacherInfo.displayName}, ${teacher.role_title}`}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(teacherInfo.displayName)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-heading text-xl font-bold text-ink-50">
                              {teacherInfo.displayName}
                            </h3>
                            {teacherInfo.isPlaceholder && (
                              <TeacherPlaceholderBadge />
                            )}
                          </div>
                          <p className="text-sm font-medium text-cyan-400">
                            {teacher.role_title}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-ink-300 sm:text-base">
                        {teacher.bio}
                      </p>

                      {teacher.fun_fact && (
                        <div className="rounded-xl border border-gold-500/20 bg-gold-500/8 px-4 py-3 text-sm text-ink-300">
                          <span className="font-semibold text-gold-400">
                            Fun fact:{" "}
                          </span>
                          {teacher.fun_fact}
                        </div>
                      )}

                      {teacher.subjects.length > 0 && (
                        <div className="mt-auto space-y-2 border-t border-white/8 pt-4">
                          <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                            Subjects Taught
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {teacher.subjects.map((subject) => (
                              <SubjectPill
                                key={subject.id}
                                accentColor={subject.accent_color}
                              >
                                Day {subject.day_number} · {subject.title}
                              </SubjectPill>
                            ))}
                          </div>
                        </div>
                      )}
                    </GlassCard>
                  </TiltCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>

        {/* How Virtual Camp Works (3 steps + safe mock dashboard preview) */}
        <Section spacing="default" blueprint>
          <Reveal>
            <div className="mb-10 max-w-2xl space-y-3">
              <p className="type-eyebrow">How Virtual Camp Works</p>
              <h2 className="type-h2 text-ink-50">
                Simple for Kids. Peace of Mind for Parents.
              </h2>
              <p className="text-base text-ink-300">
                We combine a kid-friendly Student Dashboard with Google Meet and
                Google Classroom—while keeping every class link private and
                protected behind staff approval.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <RevealGroup className="space-y-4 lg:col-span-7">
              {VIRTUAL_CAMP_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <RevealItem key={item.step}>
                    <GlassCard className="flex items-start gap-4 p-5 sm:p-6">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/12 font-heading text-base font-bold text-cyan-400">
                        {item.step}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Icon
                            className="size-4 shrink-0 text-gold-400"
                            aria-hidden="true"
                          />
                          <h3 className="font-heading text-lg font-semibold text-ink-50">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-sm leading-relaxed text-ink-300">
                          {item.description}
                        </p>
                      </div>
                    </GlassCard>
                  </RevealItem>
                );
              })}
            </RevealGroup>

            {/* Safe Mock Dashboard UI Preview (zero real links exposed!) */}
            <div className="lg:col-span-5">
              <FeaturedCard className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Lock
                        className="size-4 text-gold-400"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold tracking-wider text-gold-400 uppercase">
                        Approved Student Preview
                      </span>
                    </div>
                    <StatusBadge variant="approved">Protected</StatusBadge>
                  </div>

                  <div className="rounded-2xl border border-cyan-400/25 bg-space-900/80 p-4">
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-cyan-400 uppercase">
                      Today&apos;s Live Mission
                    </p>
                    <p className="mt-1 font-heading text-lg font-bold text-ink-50">
                      Giant Join Class Button
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-300">
                      Once approved by staff, students see one clear button for
                      their division&apos;s Google Meet and a second button for
                      Google Classroom—sized big enough for a 2nd grader to spot
                      in seconds.
                    </p>

                    <div className="mt-4 flex flex-col gap-2">
                      <div
                        aria-hidden="true"
                        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gold-shine px-4 text-sm font-bold text-space-950 opacity-90"
                      >
                        <Video className="size-4" />
                        <span>Join Class (Unlocks After Approval)</span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="flex h-10 items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 text-xs font-semibold text-cyan-400"
                      >
                        <Laptop className="size-4" />
                        <span>
                          Open Division Classroom (Optional Google Account)
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-300">
                    <strong className="text-ink-50">Privacy promise:</strong>{" "}
                    Live Google Meet links and Classroom invite codes are never
                    published on public pages. All homework, quizzes, materials,
                    and recordings live in Google Classroom, while attendance
                    and certificates are tracked here.
                  </p>
                </div>
              </FeaturedCard>
            </div>
          </div>

          <div className="mt-12">
            <RegistrationCtaBanner
              settings={settings}
              totalSeatsLeft={totalSeatsLeft}
              variant="band"
              secondaryHref="/faq"
              secondaryLabel="Have Questions? Read the FAQ"
            />
          </div>
        </Section>
      </main>

      <Footer
        contactEmail={settings.contactEmail}
        copyright={`© ${settings.campYear} ${settings.campName}. All rights reserved.`}
      />
    </>
  );
}

function AboutFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora>
          <div className="space-y-6">
            <div className="h-7 w-44 animate-pulse rounded-full bg-space-800/80" />
            <div className="h-16 w-full max-w-2xl animate-pulse rounded-2xl bg-space-800/70" />
            <div className="h-24 w-full max-w-xl animate-pulse rounded-2xl bg-space-800/50" />
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default function AboutPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Starfield />
      <Navbar />
      <Suspense fallback={<AboutFallback />}>
        <AboutContent />
      </Suspense>
    </div>
  );
}
