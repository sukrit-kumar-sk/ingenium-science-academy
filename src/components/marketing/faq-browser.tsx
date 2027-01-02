"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Laptop,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  FeaturedCard,
  Input,
  StatusBadge,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";

export type FaqCategory = "all" | "general" | "tech" | "safety" | "schedule";

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "all">;
  question: string;
  answer: string;
  keywords: string[];
}

export interface FaqDivisionSummary {
  name: string;
  recommendedGrades: string;
  capacity: number;
}

export interface FaqBrowserProps {
  campName: string;
  campDateRangeLabel: string;
  registrationWindowLabel: string;
  divisions: FaqDivisionSummary[];
  totalCapacity: number;
  certificateMinAttendance: number;
  contactEmail?: string;
}

const CATEGORY_META: {
  id: FaqCategory;
  label: string;
  icon?: typeof Sparkles;
}[] = [
  { id: "all", label: "All Questions" },
  { id: "general", label: "General", icon: Sparkles },
  { id: "tech", label: "Tech Requirements", icon: Laptop },
  { id: "safety", label: "Safety & Privacy", icon: ShieldCheck },
  { id: "schedule", label: "Schedule", icon: CalendarClock },
];

function buildFaqItems({
  campName,
  campDateRangeLabel,
  registrationWindowLabel,
  divisions,
  totalCapacity,
  certificateMinAttendance,
}: FaqBrowserProps): FaqItem[] {
  const divisionListText =
    divisions.length > 0
      ? divisions
          .map(
            (d) =>
              `${d.name} (recommended ${d.recommendedGrades}, ~${d.capacity} seats)`
          )
          .join(", ")
      : "Lower Elementary, Upper Elementary, and Middle School";

  return [
    // --- General ---
    {
      id: "who-runs-camp",
      category: "general",
      question: `Who founded and teaches ${campName}?`,
      answer: `${campName} is founded and taught by high school students who are deeply passionate about science and mentoring younger learners. Each day's topic is led by an instructor who specializes in that field, making big scientific ideas clear, welcoming, and exciting for kids in grades K–8.`,
      keywords: ["teachers", "instructors", "high school", "founders", "team"],
    },
    {
      id: "cost-and-donations",
      category: "general",
      question: "How much does the camp cost?",
      answer: `${campName} is 100% free for every participating family. We believe every curious young scientist should be able to explore STEM without financial barriers. Optional community donations to support future programming will be available soon, and donating is never required to attend.`,
      keywords: ["free", "price", "tuition", "cost", "donate", "fee"],
    },
    {
      id: "hands-on-supplies",
      category: "general",
      question: "Do we need to buy lab supplies or wait for a mailed kit?",
      answer:
        "No! There are no hands-on home experiments, supply lists, or mailed kits required. Every session is designed for live virtual discovery—combining visual models, thought experiments, live demonstrations, interactive discussions, and optional activities on Google Classroom.",
      keywords: [
        "supplies",
        "kit",
        "materials",
        "experiments",
        "hands-on",
        "mail",
      ],
    },
    {
      id: "divisions-and-capacity",
      category: "general",
      question: "How are divisions organized, and how does registration work?",
      answer: `We offer three divisions—${divisionListText}—for approximately ${totalCapacity} total students. Parents create an account during the registration window (${registrationWindowLabel}), add one or more children, pick each child's division, and set a simple student username and password. Our staff review and approve every registration before student accounts activate. If a division fills up, families can join the waitlist.`,
      keywords: [
        "divisions",
        "grades",
        "waitlist",
        "capacity",
        "register",
        "approval",
        "lower",
        "upper",
        "middle",
      ],
    },

    // --- Tech Requirements ---
    {
      id: "tech-needed",
      category: "tech",
      question: "What technology does my child need to join live classes?",
      answer:
        "Any laptop, desktop computer, Chromebook, or tablet with a modern web browser and a stable internet connection works great. Live classes take place on Google Meet, and all homework, assignments, quizzes, class materials, instructor feedback, and session recordings live in Google Classroom (one Classroom per division). Headphones and a microphone are helpful for Q&A, while cameras are optional.",
      keywords: [
        "device",
        "computer",
        "tablet",
        "chromebook",
        "internet",
        "meet",
        "classroom",
      ],
    },
    {
      id: "google-account-optional",
      category: "tech",
      question: "Does my child need their own Google account?",
      answer:
        "No—a student Google email is completely optional at registration. Kids without their own Google account are totally welcome! They can use their simple website username and password to track attendance, download their Certificate of Completion, and access live Meet links and their division's Google Classroom code (families can open Google Classroom using a parent's Google account whenever needed).",
      keywords: [
        "google",
        "gmail",
        "email",
        "optional",
        "account",
        "classroom code",
      ],
    },
    {
      id: "student-login-homework",
      category: "tech",
      question: "How do kids log in, track attendance, and submit homework?",
      answer:
        "Students log in on the Ingenium website with the simple username and password you create during registration—no student email inbox required. On the website, they tap Join Class (Google Meet), open Google Classroom, check their attendance, and unlock their Certificate of Completion. All homework, assignments, quizzes, materials, feedback, and recordings live directly on Google Classroom. If your child forgets their website password, you can reset it anytime from your Parent Dashboard.",
      keywords: [
        "login",
        "username",
        "password",
        "reset",
        "homework",
        "quizzes",
        "classroom",
        "attendance",
        "certificate",
      ],
    },

    // --- Safety & Privacy ---
    {
      id: "class-link-security",
      category: "safety",
      question: "How do you keep Google Meet and Classroom links safe?",
      answer:
        "Safety is non-negotiable. Google Meet links, Google Classroom links, Classroom invite codes, and session recordings are never published on public pages or visible in page source. They are only unlocked inside the dashboard for logged-in students whose registrations have been reviewed and approved by our staff. Instructors also use Google Meet host controls during every live session.",
      keywords: [
        "links",
        "security",
        "private",
        "meet",
        "host controls",
        "approved",
      ],
    },
    {
      id: "privacy-student-data",
      category: "safety",
      question: "What personal information do you collect, and who can see it?",
      answer:
        "We collect only the minimum information needed to run the camp safely: parent contact details, an emergency contact, basic student details (name, grade, birth date, school, science interests, optional Google email), and consent preferences. Strict database security rules ensure students see only their own records, parents see only their own children, and student full names, photos, or emails never appear on public pages.",
      keywords: [
        "privacy",
        "data",
        "coppa",
        "rls",
        "photos",
        "names",
        "minors",
      ],
    },
    {
      id: "recordings-and-consent",
      category: "safety",
      question: "Are sessions recorded, and will my child appear on camera?",
      answer:
        "Yes, live sessions are recorded and shared privately inside your division's Google Classroom for approved students so anyone who misses a day can catch up. Photo and recording consent is completely optional at registration—only students whose parents grant recording consent appear on camera, and any student is welcome to participate with their camera off.",
      keywords: ["recording", "camera", "video", "consent", "photo"],
    },
    {
      id: "code-of-conduct",
      category: "safety",
      question: "What behavior guidelines do students follow during camp?",
      answer:
        "Every parent reviews and agrees to our Camp Code of Conduct during registration (stored with a timestamp alongside parental consent). We foster a respectful, encouraging space where every question is celebrated, chat stays kind and on-topic, and instructors actively moderate every session.",
      keywords: ["conduct", "rules", "behavior", "moderation", "consent"],
    },

    // --- Schedule ---
    {
      id: "camp-dates-structure",
      category: "schedule",
      question: "When is the camp, and what is the two-week structure?",
      answer: `Camp runs for 10 weekdays across ${campDateRangeLabel}. Week 1 ("Discover") builds core foundations across five exciting branches of science, and Week 2 ("Apply") connects each of those subjects directly to real-world innovations—from medicine and robotics to climate solutions and space exploration.`,
      keywords: ["dates", "july", "week 1", "week 2", "discover", "apply"],
    },
    {
      id: "session-times-timezones",
      category: "schedule",
      question:
        "How long are daily sessions, and what if we live outside US Eastern Time?",
      answer:
        "All three divisions explore the same daily science theme, each in its own dedicated live session slot lasting 1 to 1.5 hours (with an age-tailored agenda and follow-up activities on Google Classroom). Session times are stored in US Eastern Time and displayed in ET—plus your local time zone automatically whenever you're outside Eastern Time.",
      keywords: [
        "time",
        "timezone",
        "eastern",
        "local",
        "duration",
        "hours",
        "daily",
      ],
    },
    {
      id: "missed-session-certificate",
      category: "schedule",
      question:
        "What if my child misses a day—can they still earn their certificate?",
      answer: `Absolutely! Session recordings and materials are posted privately in your division's Google Classroom so your child can catch up at their own pace. Students who attend at least ${certificateMinAttendance} of the 10 live sessions unlock a personalized downloadable PDF Certificate of Completion right on our website.`,
      keywords: [
        "missed",
        "absent",
        "recording",
        "certificate",
        "attendance",
        "pdf",
      ],
    },
  ];
}

export function FaqBrowser(props: FaqBrowserProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("all");
  const [query, setQuery] = useState("");

  const allItems = useMemo(() => buildFaqItems(props), [props]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FaqCategory, number> = {
      all: allItems.length,
      general: 0,
      tech: 0,
      safety: 0,
      schedule: 0,
    };
    for (const item of allItems) {
      counts[item.category] += 1;
    }
    return counts;
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      if (!normalized) return true;
      return (
        item.question.toLowerCase().includes(normalized) ||
        item.answer.toLowerCase().includes(normalized) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(normalized))
      );
    });
  }, [allItems, activeCategory, query]);

  const hasFilters = activeCategory !== "all" || query.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Search + Category filter controls */}
      <div className="rounded-2xl p-4 glass-panel sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <label htmlFor="faq-search" className="sr-only">
              Search frequently asked questions
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-cyan-400"
            />
            <Input
              id="faq-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search questions (e.g., Google account, recordings, time zones, supplies)..."
              className="pr-11 pl-12"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="absolute top-1/2 right-3 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-300 transition-colors hover:bg-white/10 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Tabs
              value={activeCategory}
              onValueChange={(value) => setActiveCategory(value as FaqCategory)}
            >
              <TabsList
                aria-label="FAQ categories"
                className="w-full justify-start lg:w-auto lg:flex-nowrap"
              >
                {CATEGORY_META.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <TabsTrigger
                      key={cat.id}
                      value={cat.id}
                      className="px-3 py-1.5 text-xs sm:text-sm"
                    >
                      {Icon && <Icon className="size-4" aria-hidden="true" />}
                      <span>{cat.label}</span>
                      <span className="ml-0.5 rounded-full bg-space-950/35 px-1.5 py-0.5 text-[11px] font-semibold">
                        {categoryCounts[cat.id]}
                      </span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>

            <div className="flex items-center justify-between gap-2">
              <p
                className="text-sm text-ink-300"
                aria-live="polite"
                role="status"
              >
                Showing{" "}
                <span className="font-semibold text-ink-50">
                  {filteredItems.length}
                </span>{" "}
                of {allItems.length} questions
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveCategory("all");
                  }}
                  className="inline-flex min-h-[32px] cursor-pointer items-center rounded-lg px-2 text-xs font-semibold text-cyan-400 transition-colors hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Accordion or Friendly Empty State */}
      {filteredItems.length > 0 ? (
        <Accordion type="multiple" className="flex flex-col gap-3">
          {filteredItems.map((item) => {
            const categoryLabel =
              CATEGORY_META.find((cat) => cat.id === item.category)?.label ??
              item.category;

            return (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>
                  <span className="flex flex-col items-start gap-1.5 pr-2">
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-cyan-400 uppercase">
                      {categoryLabel}
                    </span>
                    <span className="text-base sm:text-lg">
                      {item.question}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="max-w-prose text-base leading-relaxed text-ink-300">
                    {item.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl px-6 py-12 text-center glass-panel">
          <StatusBadge variant="info">No matching questions</StatusBadge>
          <h2 className="type-h3 text-ink-50">
            We couldn&apos;t find an FAQ matching &ldquo;{query.trim()}&rdquo;
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-300">
            Try a different keyword or reset the filters—or send your question
            directly to our team and we&apos;ll be happy to help.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
            {hasFilters && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
              >
                Reset filters
              </Button>
            )}
            <Button variant="primary" size="sm" asChild>
              <Link href="/contact">Ask our team</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Still have questions CTA */}
      <FeaturedCard className="mt-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <p className="type-eyebrow">Mission Support</p>
            <h2 className="type-h3 text-ink-50">Still have questions?</h2>
            <p className="max-w-prose text-base text-ink-300">
              Our student leadership team loves hearing from families. Send us a
              note and we&apos;ll reply as soon as possible.
              {props.contactEmail ? (
                <>
                  {" "}
                  You can also reach us at{" "}
                  <a
                    href={`mailto:${props.contactEmail}`}
                    className="inline-flex min-h-[32px] items-center font-medium text-cyan-400 underline-offset-4 hover:underline"
                  >
                    {props.contactEmail}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="md"
              leadingIcon={<Mail className="size-4" aria-hidden="true" />}
              trailingIcon={
                <ArrowRight className="size-4" aria-hidden="true" />
              }
              asChild
            >
              <Link href="/contact">Contact Mission Control</Link>
            </Button>
            <Button variant="secondary" size="md" asChild>
              <Link href="/curriculum">Explore Curriculum</Link>
            </Button>
          </div>
        </div>
      </FeaturedCard>
    </div>
  );
}
