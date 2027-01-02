import { Suspense } from "react";
import type { Metadata } from "next";
import {
  AuroraGlow,
  Footer,
  Navbar,
  PageHeader,
  Section,
  Starfield,
} from "@/components/layout";
import { RegistrationWizard } from "@/components/registration";
import { AtomSpinner } from "@/components/ui";
import { getPublicHomeData } from "@/lib/supabase";
import { formatCampDateRange } from "@/lib/time";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register your young scientist for Ingenium Science Academy — a free live virtual science summer camp for grades K–8.",
  openGraph: {
    title: "Register | Ingenium Science Academy",
    description:
      "Enroll your child in Ingenium Science Academy in 6 quick steps. Free for grades K–8.",
  },
};

/**
 * Fetches live public camp data inside a Suspense boundary so Next.js 16
 * `cacheComponents: true` streams dynamic content without uncached-data errors.
 */
async function RegisterContent() {
  const { settings, divisions, totalSeatsLeft } = await getPublicHomeData();
  const dateRangeCompact = formatCampDateRange(
    settings.campStartDate,
    settings.campEndDate
  );

  return (
    <>
      <main className="relative z-10 flex-1">
        {/* Hero Header pulling seamlessly behind sticky transparent navbar */}
        <section className="relative -mt-[72px] overflow-x-clip pt-[calc(72px+2.5rem)] pb-6 sm:pt-[calc(72px+3.5rem)] sm:pb-8">
          <AuroraGlow variant="hero" />

          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6">
            <PageHeader
              eyebrow={`Virtual Science Camp · ${dateRangeCompact}`}
              title="Register for Ingenium"
              highlight="Ingenium"
              subtitle="Sign up as a parent or guardian in 6 quick steps. Free live sessions on Google Meet, with homework, materials, and recordings on Google Classroom — plus attendance and your Certificate of Completion right here."
            />
          </div>
        </section>

        <Section spacing="compact" className="pb-16 md:pb-24">
          <Suspense
            fallback={
              <div className="flex justify-center py-20">
                <AtomSpinner size="lg" label="Loading registration wizard" />
              </div>
            }
          >
            <RegistrationWizard
              settings={settings}
              divisions={divisions}
              totalSeatsLeft={totalSeatsLeft}
            />
          </Suspense>
        </Section>
      </main>

      <Footer contactEmail={settings.contactEmail} />
    </>
  );
}

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-space-950 text-ink-50">
      <Starfield />
      <Navbar />

      <Suspense
        fallback={
          <>
            <main className="relative z-10 flex-1">
              <section className="relative -mt-[72px] overflow-x-clip pt-[calc(72px+2.5rem)] pb-6 sm:pt-[calc(72px+3.5rem)] sm:pb-8">
                <AuroraGlow variant="hero" />
                <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6">
                  <PageHeader
                    eyebrow="Virtual Science Camp"
                    title="Register for Ingenium"
                    highlight="Ingenium"
                    subtitle="Sign up as a parent or guardian in 6 quick steps. Free live sessions on Google Meet, with homework, materials, and recordings on Google Classroom — plus attendance and your Certificate of Completion right here."
                  />
                </div>
              </section>

              <Section spacing="compact" className="pb-16 md:pb-24">
                <div className="flex justify-center py-20">
                  <AtomSpinner size="lg" label="Loading registration wizard" />
                </div>
              </Section>
            </main>
            <Footer />
          </>
        }
      >
        <RegisterContent />
      </Suspense>
    </div>
  );
}
