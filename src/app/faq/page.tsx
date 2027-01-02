import { Suspense } from "react";
import type { Metadata } from "next";
import { formatInTimeZone } from "date-fns-tz";
import {
  Footer,
  Navbar,
  PageHeader,
  Section,
  Starfield,
} from "@/components/layout";
import { FaqBrowser } from "@/components/marketing/faq-browser";
import { getPublicHomeData } from "@/lib/supabase";
import { CAMP_TIMEZONE, formatCampDateRangeLong } from "@/lib/time";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions for parents and students about Ingenium Science Academy—divisions, tech requirements, Google Classroom, privacy, recordings, and schedules.",
  openGraph: {
    title: "Frequently Asked Questions | Ingenium Science Academy",
    description:
      "Clear answers about registration, live Google Meet sessions, Google Classroom, online safety, recordings, and time zones for our free virtual science summer camp.",
    images: ["/images/og-image.png"],
  },
};

async function FaqContent() {
  const { settings, divisions, totalCapacity } = await getPublicHomeData();

  const tz = settings.timezone || CAMP_TIMEZONE;
  const campDateRangeLabel = formatCampDateRangeLong(
    settings.campStartDate,
    settings.campEndDate
  );
  const regOpenLabel = formatInTimeZone(
    new Date(settings.registrationOpensAt),
    tz,
    "MMMM d, yyyy"
  );
  const regCloseLabel = formatInTimeZone(
    new Date(settings.registrationClosesAt),
    tz,
    "MMMM d, yyyy"
  );
  const registrationWindowLabel = `${regOpenLabel} – ${regCloseLabel}`;

  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora className="pb-8 md:pb-12">
          <PageHeader
            align="center"
            eyebrow="Frequently Asked Questions"
            title="Answers for Curious Families"
            highlight="Families"
            subtitle="Everything parents and students need to know about our free live virtual sessions, Google Classroom, kids' privacy, and daily schedules."
          />
        </Section>

        <Section spacing="compact" className="pt-2 pb-20 md:pb-24">
          <div className="mx-auto max-w-4xl">
            <FaqBrowser
              campName={settings.campName}
              campDateRangeLabel={campDateRangeLabel}
              registrationWindowLabel={registrationWindowLabel}
              divisions={divisions.map((division) => ({
                name: division.name,
                recommendedGrades: division.recommended_grades,
                capacity: division.capacity,
              }))}
              totalCapacity={totalCapacity}
              certificateMinAttendance={settings.certificateMinAttendance}
              contactEmail={settings.contactEmail}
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

function FaqFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora className="pb-16">
          <PageHeader
            align="center"
            eyebrow="Frequently Asked Questions"
            title="Answers for Curious Families"
            highlight="Families"
            subtitle="Everything parents and students need to know about our free live virtual sessions, Google Classroom, kids' privacy, and daily schedules."
          />
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default function FaqPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Starfield />
      <Navbar />
      <Suspense fallback={<FaqFallback />}>
        <FaqContent />
      </Suspense>
    </div>
  );
}
