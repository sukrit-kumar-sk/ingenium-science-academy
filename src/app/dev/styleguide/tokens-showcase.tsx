import {
  Atom,
  Bot,
  Dna,
  FlaskConical,
  HeartPulse,
  Leaf,
  Magnet,
  Mountain,
  Rocket,
  Sparkles,
  Telescope,
} from "lucide-react";
import { BrandLogo, Section } from "@/components/layout";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FeaturedCard,
  GlassCard,
  StatusBadge,
  SubjectPill,
} from "@/components/ui";

interface Swatch {
  token: string;
  hex: string;
  usage: string;
  swatchClass: string;
  lightBorder?: boolean;
}

const CORE_SPACE_SWATCHES: Swatch[] = [
  {
    token: "space-950",
    hex: "#060B1F",
    usage: "Deepest page background",
    swatchClass: "bg-space-950",
    lightBorder: true,
  },
  {
    token: "space-900",
    hex: "#0A1230",
    usage: "Main background",
    swatchClass: "bg-space-900",
    lightBorder: true,
  },
  {
    token: "space-800",
    hex: "#111B45",
    usage: "Section bands, sidebar, inputs",
    swatchClass: "bg-space-800",
    lightBorder: true,
  },
  {
    token: "space-700",
    hex: "#1A2660",
    usage: "Solid cards, skeletons",
    swatchClass: "bg-space-700",
  },
  {
    token: "space-600",
    hex: "#26357A",
    usage: "Borders, dividers, input borders",
    swatchClass: "bg-space-600",
  },
];

const ACCENT_INK_SWATCHES: Swatch[] = [
  {
    token: "gold-400",
    hex: "#FFCB5C",
    usage: "Gold hover highlight",
    swatchClass: "bg-gold-400",
  },
  {
    token: "gold-500",
    hex: "#F5B935",
    usage: "Primary CTAs, badges, highlights",
    swatchClass: "bg-gold-500",
  },
  {
    token: "gold-600",
    hex: "#D99A16",
    usage: "Pressed gold state",
    swatchClass: "bg-gold-600",
  },
  {
    token: "cyan-400",
    hex: "#38D6F5",
    usage: "Links, focus rings, info, electrons",
    swatchClass: "bg-cyan-400",
  },
  {
    token: "cyan-600",
    hex: "#0EA5C6",
    usage: "Cyan pressed state",
    swatchClass: "bg-cyan-600",
  },
  {
    token: "violet-500",
    hex: "#7C5CFF",
    usage: "Glow & gradients only (no body text)",
    swatchClass: "bg-violet-500",
  },
  {
    token: "ink-50",
    hex: "#F4F6FF",
    usage: "Primary text on dark",
    swatchClass: "bg-ink-50",
  },
  {
    token: "ink-300",
    hex: "#A9B4D6",
    usage: "Secondary / muted text",
    swatchClass: "bg-ink-300",
  },
  {
    token: "ink-500",
    hex: "#6B7699",
    usage: "Disabled text, placeholders",
    swatchClass: "bg-ink-500",
  },
];

const STATUS_SWATCHES: Swatch[] = [
  {
    token: "success",
    hex: "#34D399",
    usage: "Approved, submitted, present",
    swatchClass: "bg-success",
  },
  {
    token: "warning",
    hex: "#FBBF24",
    usage: "Pending, due soon",
    swatchClass: "bg-warning",
  },
  {
    token: "danger",
    hex: "#F87171",
    usage: "Errors, rejected, absent, live",
    swatchClass: "bg-danger",
  },
  {
    token: "info",
    hex: "#38D6F5",
    usage: "Notices & waitlist info",
    swatchClass: "bg-info",
  },
];

const SUBJECT_ACCENTS = [
  {
    name: "Bio / Health",
    token: "subject-bio",
    hex: "#34D399",
    icons: [Dna, HeartPulse],
  },
  {
    name: "Chemistry / Materials",
    token: "subject-chem",
    hex: "#C084FC",
    icons: [FlaskConical, Atom],
  },
  {
    name: "Physics / Robotics",
    token: "subject-phys",
    hex: "#38D6F5",
    icons: [Magnet, Bot],
  },
  {
    name: "Earth / Climate",
    token: "subject-earth",
    hex: "#F59E0B",
    icons: [Mountain, Leaf],
  },
  {
    name: "Astronomy / Space",
    token: "subject-astro",
    hex: "#818CF8",
    icons: [Telescope, Rocket],
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl space-y-2">
      <p className="type-eyebrow">{eyebrow}</p>
      <h2 className="type-h2 text-ink-50">{title}</h2>
      {description && <p className="type-body text-ink-300">{description}</p>}
    </div>
  );
}

function SwatchCard({ swatch }: { swatch: Swatch }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-space-800/60 backdrop-blur-md">
      <div
        className={`h-16 w-full ${swatch.swatchClass} ${
          swatch.lightBorder ? "border-b border-white/10" : ""
        }`}
        aria-hidden="true"
      />
      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-heading text-sm font-semibold text-ink-50">
            {swatch.token}
          </span>
          <span className="font-mono text-xs text-cyan-400">{swatch.hex}</span>
        </div>
        <p className="text-xs leading-snug text-ink-300">{swatch.usage}</p>
      </div>
    </div>
  );
}

export function TokensShowcase() {
  return (
    <>
      {/* 1. BRAND LOGO VARIANTS */}
      <Section id="brand" spacing="compact" className="border-t border-white/8">
        <SectionHeading
          eyebrow="01 · Brand & Logo"
          title="Concept B — Mission Crest Lockups"
          description="Owner-selected hexagonal Mission Crest paired with metallic white-to-gold Space Grotesk INGENIUM and cyan diamond-flanked Inter SCIENCE ACADEMY across all four DESIGN.md §2 variants."
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <GlassCard className="flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-sm font-semibold text-ink-50">
                Horizontal Lockup
              </span>
              <StatusBadge variant="info">Navbar default</StatusBadge>
            </div>
            <div className="flex flex-wrap items-center gap-6 rounded-xl border border-white/[0.06] bg-space-950/70 p-6">
              <BrandLogo variant="horizontal" size="sm" />
              <BrandLogo variant="horizontal" size="md" />
              <BrandLogo variant="horizontal" size="lg" />
            </div>
            <p className="text-xs text-ink-300">
              Space Grotesk Bold (+4% tracking) over Inter Medium uppercase cyan
              (+20% tracking).
            </p>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-sm font-semibold text-ink-50">
                Stacked Lockup
              </span>
              <StatusBadge variant="gold">Hero / Footer / PDF</StatusBadge>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-white/[0.06] bg-space-950/70 p-6">
              <BrandLogo variant="stacked" size="sm" />
              <BrandLogo variant="stacked" size="md" />
            </div>
            <p className="text-xs text-ink-300">
              Centered mark with generous clear space around the glowing bulb
              nucleus.
            </p>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-sm font-semibold text-ink-50">
                Mark Only
              </span>
              <StatusBadge variant="neutral">Favicon / Spinner</StatusBadge>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-white/[0.06] bg-space-950/70 p-6">
              <BrandLogo variant="mark" size="sm" />
              <BrandLogo variant="mark" size="md" />
              <BrandLogo variant="mark" size="lg" />
            </div>
            <p className="text-xs text-ink-300">
              Minimum size 24px. Three gold orbits, three cyan electrons, warm
              bulb core.
            </p>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-sm font-semibold text-ink-50">
                One-Color White
              </span>
              <StatusBadge variant="neutral">Monochrome</StatusBadge>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-white/[0.06] bg-space-950/70 p-6">
              <BrandLogo variant="white" size="md" />
              <BrandLogo variant="white" size="sm" stacked />
            </div>
            <p className="text-xs text-ink-300">
              High-contrast monochrome lockup for overlays, watermarks, or print
              headers.
            </p>
          </GlassCard>
        </div>
      </Section>

      {/* 2. COLOR SYSTEM & SURFACES */}
      <Section
        id="colors"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="02 · Color System"
          title="Navy, Gold, Cyan & Atmospheric Surfaces"
          description="WCAG AA dark-first palette. Gold buttons always carry space-950 text; violet is strictly decorative glow."
        />

        <div className="space-y-8">
          <div>
            <h3 className="type-h3 mb-4 text-ink-50">Space Surfaces</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {CORE_SPACE_SWATCHES.map((swatch) => (
                <SwatchCard key={swatch.token} swatch={swatch} />
              ))}
            </div>
          </div>

          <div>
            <h3 className="type-h3 mb-4 text-ink-50">Accents & Ink</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {ACCENT_INK_SWATCHES.map((swatch) => (
                <SwatchCard key={swatch.token} swatch={swatch} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <h3 className="type-h3 mb-4 text-ink-50">Status Colors</h3>
              <div className="grid grid-cols-2 gap-4">
                {STATUS_SWATCHES.map((swatch) => (
                  <SwatchCard key={swatch.token} swatch={swatch} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="type-h3 mb-4 text-ink-50">
                Subject Accent Tokens
              </h3>
              <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-space-800/60 p-5 backdrop-blur-md">
                {SUBJECT_ACCENTS.map((item) => {
                  const [IconA, IconB] = item.icons;
                  return (
                    <div
                      key={item.token}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-space-900/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${item.hex} 16%, transparent)`,
                            color: item.hex,
                          }}
                          aria-hidden="true"
                        >
                          <IconA className="size-4" strokeWidth={1.75} />
                        </span>
                        <div>
                          <div className="font-heading text-sm font-semibold text-ink-50">
                            {item.name}
                          </div>
                          <div className="font-mono text-xs text-ink-300">
                            {item.token} · {item.hex}
                          </div>
                        </div>
                      </div>
                      <SubjectPill
                        accentColor={item.hex}
                        icon={<IconB className="size-3.5" aria-hidden="true" />}
                      >
                        Accent Pill
                      </SubjectPill>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Signature Gradients & Glows */}
          <div>
            <h3 className="type-h3 mb-4 text-ink-50">
              Signature Gradients & Glows
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="mb-3 flex h-16 items-center justify-center rounded-xl bg-gold-shine font-heading text-sm font-bold text-space-950 shadow-glow-gold">
                  bg-gold-shine + glow-gold
                </div>
                <p className="text-xs text-ink-300">
                  Primary CTAs, earned badges, active focus highlights.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="mb-3 flex h-16 items-center justify-center rounded-xl border border-white/10 bg-aurora font-heading text-sm font-semibold text-ink-50">
                  bg-aurora
                </div>
                <p className="text-xs text-ink-300">
                  Violet 20% top-left + cyan 15% bottom-right over space-950.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="glass-border relative mb-3 flex h-16 items-center justify-center rounded-xl bg-space-800/80 font-heading text-sm font-semibold text-ink-50">
                  glass-border (1px gradient)
                </div>
                <p className="text-xs text-ink-300">
                  Cyan → violet → gold 1px border for featured panels.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="mb-3 flex h-16 items-center justify-center rounded-xl font-heading text-sm font-semibold text-ink-50 shadow-glow-sm glass-panel">
                  glass-panel + glow-sm
                </div>
                <p className="text-xs text-ink-300">
                  Frosted `rgba(17,27,69,.55)` panel with 16px backdrop blur.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="mb-3 flex h-16 items-center justify-center rounded-xl border border-cyan-400/40 bg-space-800/70 font-heading text-sm font-semibold text-cyan-400 shadow-glow-cyan">
                  glow-cyan
                </div>
                <p className="text-xs text-ink-300">
                  Active focus and interactive card hover halo.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-space-900/70 p-5">
                <div className="mb-3 flex h-16 items-center justify-center rounded-xl border border-white/10 bg-space-950 font-heading text-lg font-bold">
                  <span className="text-gold-gradient">text-gold-gradient</span>
                </div>
                <p className="text-xs text-ink-300">
                  Single-word gold emphasis inside Display or H1 headlines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* 3. TYPOGRAPHY SCALE */}
      <Section
        id="typography"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="03 · Typography"
          title="Space Grotesk & Inter Type Scale"
          description="Geometric headings paired with legible Inter body copy, tabular figures for countdowns/XP, and large student-mode ergonomics."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <GlassCard className="space-y-6 lg:col-span-2">
            <div className="space-y-1 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-display · Space Grotesk 700 · 72px / 40px
              </span>
              <p className="type-display text-ink-50">
                Explore the <span className="text-gold-gradient">Universe</span>
              </p>
            </div>

            <div className="space-y-1 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-h1 · Space Grotesk 700 · 48px / 32px
              </span>
              <p className="type-h1 text-ink-50">
                Mission Control Design System
              </p>
            </div>

            <div className="space-y-1 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-h2 · Space Grotesk 600 · 36px / 28px
              </span>
              <p className="type-h2 text-ink-50">
                Two Weeks of Discovery & Application
              </p>
            </div>

            <div className="space-y-1 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-h3 · Space Grotesk 600 · 24px / 20px
              </span>
              <p className="type-h3 text-ink-50">
                Clear Hierarchy for Parents and Kids
              </p>
            </div>

            <div className="space-y-2 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-eyebrow · Inter 600 · 13px · +12% tracking
              </span>
              <p className="type-eyebrow">EYEBROW LABEL · MISSION BRIEFING</p>
            </div>

            <div className="space-y-3 border-b border-white/[0.08] pb-5">
              <span className="font-mono text-xs text-cyan-400">
                .type-body-lg (18/17px) · .type-body (16px) · .type-small (14px)
              </span>
              <p className="type-body-lg max-w-prose text-ink-50">
                Body Large: Comfortable lead copy capped around 70 characters
                per line so parents can scan key details calmly.
              </p>
              <p className="type-body max-w-prose text-ink-300">
                Body Default: Standard UI paragraph copy in muted ink-300 with
                1.6 line height for effortless readability on deep navy panels.
              </p>
              <p className="type-small text-ink-300">
                Small / Caption: Secondary metadata, timestamps, and helper
                notes.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs text-cyan-400">
                .type-num · Space Grotesk 700 · tabular-nums
              </span>
              <div className="flex flex-wrap items-baseline gap-6">
                <span className="type-num text-4xl text-gold-400 sm:text-5xl">
                  182:04:12:33
                </span>
                <span className="type-num text-3xl text-cyan-400">340 XP</span>
                <span className="type-num text-3xl text-ink-50">08 / 10</span>
              </div>
            </div>
          </GlassCard>

          <div className="flex flex-col gap-6">
            <FeaturedCard className="flex-1">
              <div className="space-y-4">
                <StatusBadge variant="gold">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Student Ergonomics
                </StatusBadge>
                <h3 className="type-h3 text-ink-50">
                  Kid-First Sizing (Grades K–8)
                </h3>
                <p className="type-student-body text-ink-300">
                  In the student dashboard, body copy stays at least{" "}
                  <strong className="text-ink-50">18px</strong> so a 2nd grader
                  can read instructions quickly without squinting.
                </p>
                <p className="type-student-body text-ink-50">
                  Ready, scientist? Big buttons are{" "}
                  <strong className="text-gold-400">56px tall</strong> with 20px
                  labels.
                </p>
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="student"
                    className="w-full"
                    leadingIcon={<Rocket className="size-5" />}
                  >
                    Launch Activity
                  </Button>
                </div>
              </div>
            </FeaturedCard>

            <Card>
              <CardHeader>
                <CardTitle>Contrast Guardrails</CardTitle>
                <CardDescription>
                  WCAG AA compliance baked into the token layer.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm text-ink-300">
                <p>
                  <span className="font-semibold text-ink-50">Gold CTAs:</span>{" "}
                  Always paired with{" "}
                  <code className="text-cyan-400">space-950</code> text, never
                  white.
                </p>
                <p>
                  <span className="font-semibold text-ink-50">Violet 500:</span>{" "}
                  Reserved for aurora blurs and gradient borders — never body
                  copy.
                </p>
                <p>
                  <span className="font-semibold text-ink-50">Focus ring:</span>{" "}
                  2px electric cyan outline with 2px offset on every interactive
                  element.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </Section>
    </>
  );
}
