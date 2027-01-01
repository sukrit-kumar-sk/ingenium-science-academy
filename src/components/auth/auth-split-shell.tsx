import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { AuroraGlow, BrandLogo, Starfield } from "@/components/layout";
import { FeaturedCard } from "@/components/ui";
import { getIllustrationAsset } from "@/lib/assets";
import { cn } from "@/lib/utils";

const LOGIN_ART = getIllustrationAsset("login-explorer");

const TRUST_CUES = [
  { icon: ShieldCheck, label: "Private & COPPA-conscious" },
  { icon: UserCheck, label: "Parent-approved access" },
  { icon: Sparkles, label: "No Google email required" },
] as const;

export interface AuthSplitShellProps {
  /** Small cyan uppercase eyebrow above the form title. */
  eyebrow: string;
  /** Main form heading. */
  title: string;
  /** Optional gold-gradient highlighted phrase appended or matched in title. */
  subtitle?: string;
  /** Optional status or error banner shown above the form content. */
  banner?: ReactNode;
  /** Main form card body. */
  children: ReactNode;
  /** Optional footer links below the card. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Full-height split-screen auth shell (DESIGN.md §9.6):
 * - Left: BrandLogo, glowing Nano Banana space lab viewport, Einstein quote card, and 3 privacy cues.
 * - Right: Frosted-glass FeaturedCard form container with Back to Home navigation.
 * Stacks gracefully on mobile (375px) keeping the form immediately usable.
 */
export function AuthSplitShell({
  eyebrow,
  title,
  subtitle,
  banner,
  children,
  footer,
  className,
}: AuthSplitShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-space-950 text-ink-50">
      <Starfield />
      <AuroraGlow variant="hero" />

      {/* Mobile top bar (< lg) */}
      <header className="relative z-20 flex items-center justify-between gap-3 border-b border-white/8 bg-space-900/65 px-4 py-3.5 backdrop-blur-xl lg:hidden">
        <Link
          href="/"
          aria-label="Ingenium Science Academy home"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          <BrandLogo variant="horizontal" size="sm" />
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Home</span>
        </Link>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-[1280px] flex-1 grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-12">
        {/* Left: Space Explorer Brand & Inspiration Panel */}
        <aside className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-5 lg:items-start lg:text-left xl:col-span-6">
          <Link
            href="/"
            aria-label="Ingenium Science Academy home"
            className="mb-8 hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 lg:inline-flex"
          >
            <BrandLogo variant="horizontal" size="md" />
          </Link>

          <div className="relative mx-auto flex w-full max-w-[260px] items-center justify-center sm:max-w-[300px] lg:mx-0 lg:max-w-[360px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full bg-radial from-cyan-400/20 via-violet-500/12 to-transparent blur-2xl"
            />
            <Image
              src={LOGIN_ART.src}
              alt={LOGIN_ART.alt}
              width={360}
              height={360}
              priority
              className="relative z-10 h-auto w-full object-contain drop-shadow-[0_18px_40px_rgba(6,11,31,0.7)]"
            />
          </div>

          <blockquote className="mt-6 w-full max-w-md rounded-2xl border-l-4 border-l-gold-500 p-5 text-left shadow-glow-sm glass-panel">
            <p className="font-heading text-base leading-relaxed font-medium text-ink-50 sm:text-lg">
              &ldquo;The important thing is to never stop questioning.&rdquo;
            </p>
            <footer className="mt-2 text-xs font-semibold tracking-[0.12em] text-cyan-400 uppercase">
              — Albert Einstein
            </footer>
          </blockquote>

          <ul
            aria-label="Privacy and safety assurances"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 lg:justify-start"
          >
            {TRUST_CUES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 text-xs font-medium text-ink-300 sm:text-sm"
              >
                <Icon
                  className="size-4 shrink-0 text-cyan-400"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right: Frosted Glass Form Card */}
        <main
          className={cn(
            "order-1 flex w-full flex-col items-center lg:order-2 lg:col-span-7 xl:col-span-6",
            className
          )}
        >
          <div className="mb-4 hidden w-full max-w-[520px] items-center justify-start lg:flex">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>

          <FeaturedCard className="w-full max-w-[520px] p-6 sm:p-8">
            <div className="mb-6">
              <p className="type-eyebrow">{eyebrow}</p>
              <h1 className="type-h2 mt-2 text-ink-50">{title}</h1>
              {subtitle && (
                <p className="type-small mt-2 text-ink-300">{subtitle}</p>
              )}
            </div>

            {banner && <div className="mb-6">{banner}</div>}

            {children}
          </FeaturedCard>

          {footer && (
            <div className="mt-5 w-full max-w-[520px] text-center text-sm text-ink-300">
              {footer}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
