import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Footer,
  Navbar,
  PageHeader,
  Section,
  Starfield,
} from "@/components/layout";
import { CurriculumTimeline } from "@/components/marketing/curriculum-timeline";
import { RegistrationCtaBanner } from "@/components/marketing/registration-cta-banner";
import { StatusBadge } from "@/components/ui";
import { getPublicCurriculumData } from "@/lib/supabase";
import { formatCampDateRange, formatCampDateRangeLong } from "@/lib/time";

export const metadata: Metadata = {
  title: "Curriculum",
  description:
    "Explore the 10-day Ingenium Science Academy curriculum—Week 1 Discover and Week 2 Apply—with live division schedules in US Eastern Time and Google Classroom activities.",
  openGraph: {
    title: "10-Day Curriculum | Ingenium Science Academy",
    description:
      "Flip through all 10 daily missions across Biology, Chemistry, Physics, Earth Science, Astronomy, and their real-world applications.",
    images: ["/images/og-image.png"],
  },
};

async function CurriculumContent() {
  const { settings, divisions, teachers, subjects, sessions } =
    await getPublicCurriculumData();

  const totalSeatsLeft = divisions.reduce((sum, d) => sum + d.seats_left, 0);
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
        <Section spacing="hero" aurora blueprint className="pb-8 md:pb-12">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge variant="info">{campDatesLong}</StatusBadge>
            </div>

            <PageHeader
              eyebrow={`10-Day Mission Map · ${campDatesShort}`}
              title="Discover the Science. Apply It to the World."
              highlight="Apply It"
              subtitle="Every weekday explores a new branch of science—building core concepts in Week 1 and connecting them to real-world innovations in Week 2. Pick your division to preview live session times in US Eastern Time (your local time appears alongside ET whenever you're outside Eastern Time)."
            />

            <RegistrationCtaBanner
              settings={settings}
              totalSeatsLeft={totalSeatsLeft}
              variant="inline"
              secondaryHref="/about#team"
              secondaryLabel="Meet the Instructors"
            />
          </div>
        </Section>

        <Section spacing="compact" blueprint className="pt-4 pb-20 md:pb-24">
          <CurriculumTimeline
            settings={settings}
            totalSeatsLeft={totalSeatsLeft}
            subjects={subjects}
            divisions={divisions}
            teachers={teachers}
            sessions={sessions}
            campTimeZone={settings.timezone}
          />
        </Section>
      </main>

      <Footer
        contactEmail={settings.contactEmail}
        copyright={`© ${settings.campYear} ${settings.campName}. All rights reserved.`}
      />
    </>
  );
}

function CurriculumFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora blueprint className="pb-16">
          <div className="space-y-6">
            <div className="h-7 w-48 animate-pulse rounded-full bg-space-800/80" />
            <div className="h-14 w-full max-w-2xl animate-pulse rounded-2xl bg-space-800/70" />
            <div className="h-20 w-full max-w-xl animate-pulse rounded-2xl bg-space-800/50" />
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default function CurriculumPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Starfield />
      <Navbar />
      <Suspense fallback={<CurriculumFallback />}>
        <CurriculumContent />
      </Suspense>
    </div>
  );
}
