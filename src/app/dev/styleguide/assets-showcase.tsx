"use client";

import * as React from "react";
import Image from "next/image";
import {
  Atom,
  Bot,
  CheckCircle2,
  Clock,
  Dna,
  FileCode2,
  FlaskConical,
  HeartPulse,
  Leaf,
  Magnet,
  Minus,
  Mountain,
  Plus,
  Rocket,
  Sparkles,
  Telescope,
} from "lucide-react";
import { Section } from "@/components/layout";
import {
  Button,
  GlassCard,
  ProgressBar,
  ProgressRing,
  StatusBadge,
  SubjectBadge,
  XpLevelBadge,
} from "@/components/ui";
import {
  BRAND_ICON_ASSETS,
  FINAL_LOGO_SLOTS,
  ILLUSTRATION_ASSETS,
  LOGO_CONCEPT_ASSETS,
  MANIFEST_PATH,
  OG_IMAGE_ASSET,
  SUBJECT_ASSETS,
  type SubjectIconName,
} from "@/lib/assets";
import { XP_LEVELS, getXpProgress } from "@/lib/utils";

const SUBJECT_ICON_MAP: Record<
  SubjectIconName,
  React.ComponentType<{ className?: string }>
> = {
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

const BADGE_SHOWCASE_ITEMS: Array<{
  label: string;
  accentColor: string;
  icon: React.ReactNode;
  earned: boolean;
  earnedDate?: string;
  unlockHint?: string;
}> = [
  {
    label: "Biology",
    accentColor: "#34D399",
    icon: <Dna />,
    earned: true,
    earnedDate: "Unlocked · +50 XP",
  },
  {
    label: "Chemistry",
    accentColor: "#C084FC",
    icon: <FlaskConical />,
    earned: true,
    earnedDate: "Unlocked · +50 XP",
  },
  {
    label: "Physics",
    accentColor: "#38D6F5",
    icon: <Magnet />,
    earned: true,
    earnedDate: "Unlocked · +50 XP",
  },
  {
    label: "Earth Science",
    accentColor: "#F59E0B",
    icon: <Mountain />,
    earned: false,
    unlockHint: "Attend Day 4 to unlock",
  },
  {
    label: "Astronomy",
    accentColor: "#818CF8",
    icon: <Telescope />,
    earned: false,
    unlockHint: "Attend Day 5 to unlock",
  },
];

export function AssetsShowcase() {
  const [previewXp, setPreviewXp] = React.useState(380);
  const progress = getXpProgress(previewXp);
  const readySubjectCount = SUBJECT_ASSETS.filter(
    (asset) => asset.status === "ready"
  ).length;
  const pendingSubjectCount = SUBJECT_ASSETS.length - readySubjectCount;

  return (
    <Section id="assets" spacing="compact" className="border-t border-white/8">
      <SectionHeading
        eyebrow="10 · Brand Assets, Illustrations & Badges"
        title="Mission Crest SVGs, Open Graph Card, Nano Banana Art & Badges"
        description="Final Concept B SVG lockups, favicons/manifest, 1200×630 Open Graph preview, all 18/18 genuine Nano Banana WebPs (< 200 KB each, including 10/10 subjects), hexagonal SubjectBadge states, and the 5-tier XP level system."
      />

      <div className="space-y-12">
        {/* A. Final Concept B SVG Lockups, Favicons & Open Graph Social Card */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="type-h3 text-ink-50">
                Final Brand Files — Concept B Mission Crest
              </h3>
              <p className="text-sm text-ink-300">
                Production standalone SVGs (`public/logo-*.svg`), favicon/PWA
                icons, `manifest.webmanifest`, and the 1200×630 Open Graph card.
              </p>
            </div>
            <StatusBadge variant="approved" dot>
              Concept B finalized
            </StatusBadge>
          </div>

          {/* 4 Standalone SVGs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {FINAL_LOGO_SLOTS.map((logo) => (
              <GlassCard
                key={logo.key}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold text-ink-50">
                    {logo.label}
                  </span>
                  <span className="font-mono text-xs text-cyan-400">
                    {logo.src} · {logo.fileSizeKb} KB
                  </span>
                </div>

                <div className="flex min-h-[144px] items-center justify-center rounded-xl border border-white/[0.08] bg-space-950 p-5">
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    unoptimized
                    className={
                      logo.variant === "mark"
                        ? "size-24 object-contain"
                        : logo.variant === "stacked"
                          ? "h-36 w-auto object-contain"
                          : "h-20 w-auto max-w-full object-contain"
                    }
                  />
                </div>

                <p className="text-xs leading-relaxed text-ink-300">
                  {logo.usage}
                </p>
              </GlassCard>
            ))}
          </div>

          {/* Open Graph Social Card + Favicon / PWA Icon Strip */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <GlassCard className="flex flex-col justify-between gap-4 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-heading text-base font-semibold text-ink-50">
                    {OG_IMAGE_ASSET.label}
                  </h4>
                  <p className="text-xs text-ink-300">
                    Wired into `openGraph.images` and `twitter.images` in root
                    metadata.
                  </p>
                </div>
                <span className="font-mono text-xs text-cyan-400">
                  {OG_IMAGE_ASSET.width}×{OG_IMAGE_ASSET.height} PNG ·{" "}
                  {OG_IMAGE_ASSET.fileSizeKb} KB
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 bg-space-950">
                <Image
                  src={OG_IMAGE_ASSET.src}
                  alt={OG_IMAGE_ASSET.alt}
                  width={OG_IMAGE_ASSET.width}
                  height={OG_IMAGE_ASSET.height}
                  sizes="(max-width: 1024px) 92vw, 680px"
                  className="aspect-[1200/630] h-auto w-full object-cover"
                />
              </div>

              <p className="text-xs leading-relaxed text-ink-300">
                <span className="font-semibold text-ink-50">Alt:</span>{" "}
                {OG_IMAGE_ASSET.alt}
              </p>
            </GlassCard>

            <GlassCard className="flex flex-col justify-between gap-5 lg:col-span-2">
              <div className="space-y-1">
                <h4 className="font-heading text-base font-semibold text-ink-50">
                  Favicon, Apple Touch & PWA Icons
                </h4>
                <p className="text-xs text-ink-300">
                  Simplified crest for 16px/32px tabs; full crest on deep navy
                  tiles for iOS and PWA installs.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                {BRAND_ICON_ASSETS.map((icon) => (
                  <div
                    key={icon.key}
                    className="flex flex-col items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-space-950/80 p-3 text-center"
                  >
                    <div className="flex h-16 items-center justify-center">
                      <Image
                        src={icon.src}
                        alt={icon.alt}
                        width={icon.width}
                        height={icon.height}
                        unoptimized
                        className={
                          icon.width <= 32
                            ? "rounded-sm"
                            : "size-14 rounded-xl object-contain"
                        }
                      />
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-heading text-xs font-semibold text-ink-50">
                        {icon.label}
                      </div>
                      <div className="font-mono text-[11px] text-cyan-400">
                        {icon.fileSizeKb} KB
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-space-900/70 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-ink-50">
                  <FileCode2
                    className="size-4 text-cyan-400"
                    aria-hidden="true"
                  />
                  Web Manifest
                </span>
                <code className="font-mono text-cyan-400">{MANIFEST_PATH}</code>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* B. Logo Concepts History Strip (Concept B Highlighted as Selected) */}
        <div className="space-y-4 border-t border-white/[0.08] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="type-h3 text-ink-50">
                Nano Banana Logo Concepts (Concept B Selected)
              </h3>
              <p className="text-sm text-ink-300">
                Original three Nano Banana explorations — the owner selected{" "}
                <strong className="text-gold-400">
                  Concept B — Mission Crest
                </strong>{" "}
                as the final brand mark.
              </p>
            </div>
            <StatusBadge variant="gold">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Selected: Concept B
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LOGO_CONCEPT_ASSETS.map((concept) => {
              const isSelected = Boolean(concept.selected);
              return (
                <GlassCard
                  key={concept.key}
                  className={
                    isSelected
                      ? "flex flex-col justify-between gap-4 border-gold-500/60 bg-space-800/75 shadow-glow-gold"
                      : "flex flex-col justify-between gap-4 opacity-85"
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-base font-semibold text-ink-50">
                      {concept.label}
                    </span>
                    {isSelected ? (
                      <StatusBadge variant="approved" dot>
                        Selected
                      </StatusBadge>
                    ) : (
                      <StatusBadge variant="neutral">
                        Concept {concept.conceptCode}
                      </StatusBadge>
                    )}
                  </div>

                  <div className="flex items-center justify-center rounded-2xl border border-white/[0.08] bg-space-950 p-4">
                    <Image
                      src={concept.src}
                      alt={concept.alt}
                      width={concept.width}
                      height={concept.height}
                      sizes="(max-width: 768px) 80vw, 260px"
                      className="aspect-square w-full max-w-[220px] rounded-xl object-contain"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm leading-relaxed text-ink-300">
                      {concept.summary}
                    </p>
                    <p className="font-mono text-xs text-cyan-400">
                      {concept.width}×{concept.height} WebP ·{" "}
                      {concept.fileSizeKb} KB
                    </p>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* C. Subject Illustrations (10/10 Ready Nano Banana WebPs) */}
        <div className="space-y-4 border-t border-white/[0.08] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="type-h3 text-ink-50">
                Subject Illustrations (100% Nano Banana Policy)
              </h3>
              <p className="text-sm text-ink-300">
                All {readySubjectCount}/{SUBJECT_ASSETS.length} Week 1 Discover
                and Week 2 Apply transparent WebP illustrations are ready (each
                strictly under 200 KB).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge variant="approved" dot>
                {readySubjectCount}/{SUBJECT_ASSETS.length} ready
              </StatusBadge>
              {pendingSubjectCount > 0 && (
                <StatusBadge variant="pending" dot>
                  {pendingSubjectCount} awaiting quota reset
                </StatusBadge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {SUBJECT_ASSETS.map((asset) => {
              const Icon = SUBJECT_ICON_MAP[asset.iconName];

              if (asset.status === "ready") {
                return (
                  <div
                    key={asset.key}
                    className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-space-700/55 backdrop-blur-md"
                  >
                    <div
                      aria-hidden="true"
                      className="h-1 w-full shrink-0"
                      style={{ backgroundColor: asset.accentColor }}
                    />
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-sm font-semibold text-ink-50">
                          {asset.label}
                        </span>
                        <span className="font-mono text-[11px] text-cyan-400">
                          {asset.fileSizeKb} KB
                        </span>
                      </div>

                      <div className="flex aspect-square items-center justify-center rounded-xl border border-white/[0.06] bg-space-950/75 p-3">
                        <Image
                          src={asset.src}
                          alt={asset.alt}
                          width={asset.width}
                          height={asset.height}
                          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 30vw, 200px"
                          className="size-full object-contain"
                        />
                      </div>

                      <p className="text-xs leading-relaxed text-ink-300">
                        <span className="font-semibold text-ink-50">Alt:</span>{" "}
                        {asset.alt}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={asset.key}
                  className="flex flex-col overflow-hidden rounded-2xl border border-dashed border-white/15 bg-space-800/45 backdrop-blur-md"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full shrink-0 opacity-60"
                    style={{ backgroundColor: asset.accentColor }}
                  />
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-semibold text-ink-50">
                        {asset.label}
                      </span>
                    </div>

                    <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.06] bg-space-950/55 p-4 text-center">
                      <span
                        className="flex size-12 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${asset.accentColor} 15%, transparent)`,
                          color: asset.accentColor,
                        }}
                        aria-hidden="true"
                      >
                        <Icon className="size-6" />
                      </span>
                      <StatusBadge variant="pending" className="text-[11px]">
                        <Clock className="size-3" aria-hidden="true" />
                        Quota Pending
                      </StatusBadge>
                      <p className="text-xs leading-snug text-ink-300">
                        {asset.pendingReason}
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-ink-500">
                      Reserved for genuine Nano Banana artwork (no stand-in
                      image rendered).
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* D. Character, Login & Hero Fallback Illustrations */}
        <div className="space-y-4 border-t border-white/[0.08] pt-10">
          <div>
            <h3 className="type-h3 text-ink-50">
              Astronauts, Login Scene & 3D Hero Fallback
            </h3>
            <p className="text-sm text-ink-300">
              5 transparent Nano Banana WebP illustrations powering 404, empty
              states, Login split view, and the static / reduced-motion hero
              fallback.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ILLUSTRATION_ASSETS.map((item) => (
              <GlassCard
                key={item.key}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold text-ink-50">
                    {item.label}
                  </span>
                  <span className="font-mono text-xs text-cyan-400">
                    {item.fileSizeKb} KB
                  </span>
                </div>

                <div className="flex aspect-square items-center justify-center rounded-xl border border-white/[0.06] bg-space-950/75 p-4">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 640px) 85vw, (max-width: 1024px) 42vw, 320px"
                    className="size-full max-h-[220px] object-contain"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-cyan-400">
                    {item.usage}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-300">
                    <span className="font-semibold text-ink-50">Alt:</span>{" "}
                    {item.alt}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* E. Hexagonal SubjectBadge Showcase */}
        <div className="space-y-6 border-t border-white/[0.08] pt-10">
          <div>
            <h3 className="type-h3 text-ink-50">
              SubjectBadge (Hexagonal SVG — Earned & Locked)
            </h3>
            <p className="text-sm text-ink-300">
              Gold-shine hex frame with faceted glass sheen and subject-accent
              glow when earned; muted dashed silhouette with lock overlay and
              unlock hint when locked.
            </p>
          </div>

          <GlassCard className="space-y-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {BADGE_SHOWCASE_ITEMS.map((badge) => (
                <div key={badge.label} className="flex justify-center">
                  <SubjectBadge
                    label={badge.label}
                    icon={badge.icon}
                    accentColor={badge.accentColor}
                    earned={badge.earned}
                    earnedDate={badge.earnedDate}
                    unlockHint={badge.unlockHint}
                    size="md"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-end justify-around gap-6 border-t border-white/[0.08] pt-6">
              <div className="flex flex-col items-center gap-2">
                <SubjectBadge
                  label="Small"
                  icon={<Sparkles />}
                  accentColor="#38D6F5"
                  earned
                  size="sm"
                />
                <span className="font-mono text-xs text-ink-300">size=sm</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <SubjectBadge
                  label="Medium"
                  icon={<Rocket />}
                  accentColor="#818CF8"
                  earned
                  size="md"
                />
                <span className="font-mono text-xs text-ink-300">size=md</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <SubjectBadge
                  label="Large"
                  icon={<Atom />}
                  accentColor="#C084FC"
                  earned
                  size="lg"
                />
                <span className="font-mono text-xs text-ink-300">size=lg</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* F. XP Level Progression */}
        <div className="space-y-6 border-t border-white/[0.08] pt-10">
          <div>
            <h3 className="type-h3 text-ink-50">
              XP Level Progression (`XP_LEVELS` & `XpLevelBadge`)
            </h3>
            <p className="text-sm text-ink-300">
              Five motivational tiers from DESIGN.md §8: Cadet → Explorer →
              Scientist → Pioneer → Ingenium Legend.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <GlassCard className="space-y-3 lg:col-span-2">
              {XP_LEVELS.map((tier) => {
                const isActive = progress.currentLevel.key === tier.key;
                return (
                  <div
                    key={tier.key}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                      isActive
                        ? "border-gold-500/45 bg-gold-500/10"
                        : "border-white/[0.06] bg-space-900/60"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-ink-300">
                        Tier {tier.tier}
                      </span>
                      <XpLevelBadge level={tier} size="sm" />
                      <span className="text-sm text-ink-300">
                        {tier.tagline}
                      </span>
                    </div>
                    <span className="type-num text-sm text-ink-50">
                      {tier.minXp}+ XP
                    </span>
                  </div>
                );
              })}
            </GlassCard>

            <GlassCard className="flex flex-col items-center justify-between gap-5 text-center">
              <XpLevelBadge xp={previewXp} showXp />

              <ProgressRing
                value={progress.progressPercent}
                max={100}
                size={144}
                strokeWidth={11}
                label="XP level tier progress"
                valueLabel={`${previewXp} XP`}
                sublabel={progress.currentLevel.name}
              />

              <div className="w-full space-y-3">
                <ProgressBar
                  value={progress.progressPercent}
                  max={100}
                  label={
                    progress.nextLevel
                      ? `Next: ${progress.nextLevel.name}`
                      : "Max tier reached"
                  }
                  valueLabel={
                    progress.nextLevel
                      ? `${progress.xpNeededForNext} XP to go`
                      : "100%"
                  }
                  tone="gold"
                  size="sm"
                />
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Minus className="size-4" />}
                    onClick={() => setPreviewXp((v) => Math.max(0, v - 100))}
                    aria-label="Decrease level preview XP by 100"
                  >
                    -100
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leadingIcon={<Plus className="size-4" />}
                    onClick={() => setPreviewXp((v) => Math.min(1000, v + 100))}
                    aria-label="Increase level preview XP by 100"
                  >
                    +100
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewXp(950)}
                  >
                    Legend
                  </Button>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </Section>
  );
}
