import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  HelpCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  Footer,
  Navbar,
  PageHeader,
  Section,
  Starfield,
} from "@/components/layout";
import { ContactForm } from "@/components/marketing/contact-form";
import { Button, GlassCard, StatusBadge } from "@/components/ui";
import { getPublicCampSettings } from "@/lib/supabase";
import { formatCampDateRangeLong } from "@/lib/time";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Ingenium Science Academy team with questions about registration, divisions, virtual sessions, accessibility, or safety.",
  openGraph: {
    title: "Contact Mission Control | Ingenium Science Academy",
    description:
      "Reach our student-led camp team with questions about Ingenium Science Academy.",
    images: ["/images/og-image.png"],
  },
};

async function ContactContent() {
  const settings = await getPublicCampSettings();
  const campDatesLong = formatCampDateRangeLong(
    settings.campStartDate,
    settings.campEndDate
  );

  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora className="pb-8 md:pb-12">
          <PageHeader
            eyebrow="Mission Control"
            title="Get in Touch With Our Team"
            highlight="Our Team"
            subtitle="Have a question about divisions, schedules, accessibility, or how our live virtual camp works? Send us a message and our student leadership team will reply by email."
          />
        </Section>

        <Section spacing="compact" className="pt-2 pb-20 md:pb-24">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            {/* Mission Control Info Card */}
            <div className="space-y-6 lg:col-span-5">
              <GlassCard className="space-y-6 p-6 sm:p-8">
                <div className="space-y-2">
                  <StatusBadge variant="info">Mission Control Info</StatusBadge>
                  <h2 className="type-h3 text-ink-50">
                    Direct Support &amp; Camp Details
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-300">
                    {settings.campName} is run by a dedicated team of high
                    school student scientists. We read every parent and family
                    inquiry carefully.
                  </p>
                </div>

                <div className="space-y-4 border-t border-white/8 pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400">
                      <Mail className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="mt-0.5 inline-flex min-h-[32px] items-center font-medium break-all text-ink-50 transition-colors hover:text-cyan-400"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                      <Clock className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                        Response Time
                      </p>
                      <p className="mt-0.5 font-medium text-ink-50">
                        Typically within 1–2 days
                      </p>
                      <p className="text-xs text-ink-300">
                        Faster during registration and camp weeks.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success">
                      <CalendarDays className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-ink-300 uppercase">
                        Camp Dates
                      </p>
                      <p className="mt-0.5 font-medium text-ink-50">
                        {campDatesLong}
                      </p>
                      <p className="text-xs text-ink-300">
                        10 weekdays · Live online · Free admission
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-cyan-400/20 bg-space-900/65 p-4 text-xs leading-relaxed text-ink-300">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-cyan-400">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    <span>Student Privacy Reminder</span>
                  </div>
                  For your child&apos;s privacy, please wait until official
                  registration (rather than this public contact form) to submit
                  student birth dates or emergency contacts.
                </div>
              </GlassCard>

              <GlassCard className="space-y-4 p-6">
                <div className="flex items-center gap-2.5">
                  <HelpCircle
                    className="size-5 text-gold-400"
                    aria-hidden="true"
                  />
                  <h3 className="font-heading text-base font-semibold text-ink-50">
                    Looking for a quick answer?
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-ink-300">
                  Our FAQ covers Google Classroom, optional Google accounts,
                  session recordings, time zones, and division recommendations
                  in detail.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    trailingIcon={
                      <ArrowRight className="size-4" aria-hidden="true" />
                    }
                    asChild
                  >
                    <Link href="/faq">Browse FAQ</Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/curriculum">View Curriculum</Link>
                  </Button>
                </div>
              </GlassCard>
            </div>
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

function ContactFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora className="pb-16">
          <PageHeader
            eyebrow="Mission Control"
            title="Get in Touch With Our Team"
            highlight="Our Team"
            subtitle="Have a question about divisions, schedules, accessibility, or how our live virtual camp works? Send us a message and our student leadership team will reply by email."
          />
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default function ContactPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Starfield />
      <Navbar />
      <Suspense fallback={<ContactFallback />}>
        <ContactContent />
      </Suspense>
    </div>
  );
}
