import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Heart,
  Mail,
  Rocket,
  Sparkles,
} from "lucide-react";
import {
  Footer,
  Navbar,
  PageHeader,
  RevealGroup,
  RevealItem,
  Section,
  Starfield,
} from "@/components/layout";
import { Button, FeaturedCard, GlassCard, StatusBadge } from "@/components/ui";
import { getPublicCampSettings } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Support Ingenium Science Academy—help keep our live virtual science summer camp 100% free for young scientists in grades K–8. Online donations coming soon.",
  openGraph: {
    title: "Fuel the Next Generation of Scientists | Ingenium Science Academy",
    description:
      "Support student-led STEM education and keep Ingenium Science Academy 100% free for grades K–8.",
    images: ["/images/og-image.png"],
  },
};

const IMPACT_PILLARS = [
  {
    title: "Keeping Camp 100% Free",
    description:
      "Community generosity ensures every student in grades K–8 can attend all 10 live days of science exploration with zero tuition fees and zero required supply costs.",
    icon: Sparkles,
    accentClass: "bg-gold-500/15 text-gold-400 border-gold-500/30",
  },
  {
    title: "Empowering Young Explorers",
    description:
      "Supports accessible live virtual classrooms, attendance tracking, Google Classroom resources, and personalized completion certificates that celebrate every learner's curiosity.",
    icon: Rocket,
    accentClass: "bg-cyan-400/15 text-cyan-400 border-cyan-400/30",
  },
  {
    title: "Supporting Student-Led STEM",
    description:
      "Backs passionate high school instructors who volunteer their summer to design curriculum, mentor younger peers, and expand outreach to new communities.",
    icon: GraduationCap,
    accentClass: "bg-success/15 text-success border-success/30",
  },
] as const;

async function DonateContent() {
  const settings = await getPublicCampSettings();

  return (
    <>
      <main className="relative z-10 flex-1">
        {/* Hero */}
        <Section spacing="hero" aurora className="pb-10 md:pb-14">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
            <div className="relative w-full max-w-[300px] overflow-hidden rounded-3xl border border-gold-500/25 bg-space-950/80 shadow-glow-gold sm:max-w-[340px]">
              <Image
                src="/images/scenes/donate-hero-beacon.webp"
                alt="Glowing golden star energy core floating inside cyan orbital rings and starlight"
                width={340}
                height={255}
                preload
                className="h-auto w-full object-cover"
              />
            </div>

            <PageHeader
              align="center"
              eyebrow="Support Young Scientists"
              title="Fuel the Next Generation of Scientists"
              highlight="Next Generation"
              subtitle={`${settings.campName} is 100% free for every family. Optional community contributions will help us keep virtual STEM education accessible, engaging, and open to curious kids everywhere.`}
            />

            {/* Placeholder Donation Card */}
            <FeaturedCard className="w-full max-w-2xl text-center">
              <div className="flex flex-col items-center gap-5">
                <StatusBadge variant="gold">
                  Optional Community Support
                </StatusBadge>

                <h2 className="type-h3 text-ink-50">
                  Online Donations Are Launching Soon
                </h2>

                <p className="max-w-lg text-sm leading-relaxed text-ink-300 sm:text-base">
                  We are currently finalizing our donation partner so every
                  contribution is simple, secure, and transparent. Attending{" "}
                  {settings.campName} is—and will always remain—completely free
                  for families.
                </p>

                <div className="pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={!settings.donateEnabled}
                    leadingIcon={
                      <Heart className="size-5" aria-hidden="true" />
                    }
                  >
                    Donations Coming Soon
                  </Button>
                </div>

                <p className="text-xs text-ink-300">
                  Interested in sponsoring, partnering, or being notified when
                  donations open?
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Mail className="size-4" aria-hidden="true" />}
                    asChild
                  >
                    <Link href="/contact">Contact Our Team</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    trailingIcon={
                      <ArrowRight className="size-4" aria-hidden="true" />
                    }
                    asChild
                  >
                    <Link href="/register">Register a Student</Link>
                  </Button>
                </div>
              </div>
            </FeaturedCard>
          </div>
        </Section>

        {/* 3 Impact Cards */}
        <Section spacing="compact" className="pb-20 md:pb-24">
          <div className="mb-10 text-center">
            <p className="type-eyebrow">Where Support Goes</p>
            <h2 className="type-h2 mt-2 text-ink-50">
              How Every Contribution Makes a Difference
            </h2>
          </div>

          <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {IMPACT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <RevealItem key={pillar.title}>
                  <GlassCard interactive className="flex h-full flex-col gap-4">
                    <div
                      className={`flex size-12 items-center justify-center rounded-xl border ${pillar.accentClass}`}
                    >
                      <Icon
                        className="size-6"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="type-h3 text-ink-50">{pillar.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-300">
                      {pillar.description}
                    </p>
                  </GlassCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Section>
      </main>

      <Footer
        contactEmail={settings.contactEmail}
        copyright={`© ${settings.campYear} ${settings.campName}. All rights reserved.`}
      />
    </>
  );
}

function DonateFallback() {
  return (
    <>
      <main className="relative z-10 flex-1">
        <Section spacing="hero" aurora className="pb-16">
          <PageHeader
            align="center"
            eyebrow="Support Young Scientists"
            title="Fuel the Next Generation of Scientists"
            highlight="Next Generation"
            subtitle="100% free for every family. Optional community contributions will help keep virtual STEM education accessible to curious kids everywhere."
          />
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default function DonatePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Starfield />
      <Navbar />
      <Suspense fallback={<DonateFallback />}>
        <DonateContent />
      </Suspense>
    </div>
  );
}
