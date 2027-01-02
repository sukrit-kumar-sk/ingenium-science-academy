import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import {
  AuroraGlow,
  Footer,
  Navbar,
  PageHeader,
  Starfield,
} from "@/components/layout";
import { AtomSpinner, Button, StatusBadge } from "@/components/ui";
import { getCurrentUserContext } from "@/lib/auth/session";
import { TokensShowcase } from "./tokens-showcase";
import { StyleguideShowcase } from "./styleguide-showcase";
import { AssetsShowcase } from "./assets-showcase";

export const metadata: Metadata =
  process.env.NODE_ENV === "production"
    ? {
        title: "Not Found",
        robots: { index: false, follow: false },
      }
    : {
        title: "Design System Style Guide (Internal)",
        description:
          "Internal J2 design system and layout showcase for Ingenium Science Academy. Not indexed for search.",
        robots: {
          index: false,
          follow: false,
        },
      };

const QUICK_NAV = [
  { href: "#brand", label: "Brand" },
  { href: "#colors", label: "Colors" },
  { href: "#typography", label: "Typography" },
  { href: "#buttons", label: "Buttons" },
  { href: "#forms", label: "Forms" },
  { href: "#cards", label: "Cards" },
  { href: "#feedback", label: "Feedback" },
  { href: "#primitives", label: "Primitives" },
  { href: "#layout-preview", label: "Effects & Shell" },
  { href: "#assets", label: "Assets & Badges" },
];

async function StyleguideGate() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured || !ctx.user || ctx.role !== "staff") {
    notFound();
  }
  return <StyleguideContent />;
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-space-950">
          <AtomSpinner size="lg" label="Checking staff access" />
        </div>
      }
    >
      <StyleguideGate />
    </Suspense>
  );
}

function StyleguideContent() {
  return (
    <div id="top" className="relative flex min-h-screen flex-col bg-space-950">
      <Starfield />

      {/* Internal Dev Notice Banner */}
      <div
        role="note"
        className="relative z-40 border-b border-warning/30 bg-space-900/95 px-4 py-2.5 text-ink-50 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className="size-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <span>
              <strong className="font-semibold text-warning">
                Internal Dev Route:
              </strong>{" "}
              <code className="rounded bg-space-800 px-1.5 py-0.5 text-cyan-400">
                /dev/styleguide
              </code>{" "}
              is excluded from search engines and will be removed or protected
              before launch (J14).
            </span>
          </div>
          <StatusBadge variant="pending">noindex · dev only</StatusBadge>
        </div>
      </div>

      <Navbar
        brandHref="/"
        links={[
          { label: "Home", href: "/" },
          { label: "Tokens", href: "#colors" },
          { label: "Buttons", href: "#buttons" },
          { label: "Forms", href: "#forms" },
          { label: "Shell", href: "#layout-preview" },
          { label: "Assets", href: "#assets" },
        ]}
        ctaLabel="Back to Home"
        ctaHref="/"
        showAuthActions={false}
      />

      <main className="relative z-10 flex-1">
        {/* Hero Header — full-width section so AuroraGlow bleeds smoothly behind transparent navbar */}
        <section className="relative -mt-[72px] overflow-x-clip pt-[calc(72px+2.5rem)] pb-8 md:pt-[calc(72px+3.5rem)]">
          <AuroraGlow variant="hero" showGold />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] space-y-6 px-4 sm:px-6">
            <PageHeader
              eyebrow="J2 · Design System & Layout Shell"
              title="Ingenium Science Academy Style Guide"
              highlight="Style Guide"
              subtitle="Live reference for every color token, typography scale, base UI primitive, atmospheric effect, and responsive layout shell specified in DESIGN.md."
              actions={
                <>
                  <Button
                    asChild
                    variant="secondary"
                    size="sm"
                    leadingIcon={<ArrowLeft className="size-4" />}
                  >
                    <Link href="/">Return to Home</Link>
                  </Button>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/this-route-does-not-exist">
                      Preview 404 Page
                    </Link>
                  </Button>
                </>
              }
            />

            {/* Quick Section Jump Pills */}
            <nav
              aria-label="Style guide sections"
              className="flex flex-wrap gap-2 pt-2"
            >
              {QUICK_NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-space-800/75 px-4 text-sm font-medium text-ink-300 backdrop-blur-md transition-colors duration-150 hover:border-cyan-400/40 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        <TokensShowcase />
        <StyleguideShowcase />
        <AssetsShowcase />
      </main>

      <Footer
        tagline="Internal J2 visual specification preview for Ingenium Science Academy."
        columns={[
          {
            title: "Foundations",
            links: [
              { label: "Brand & Logo", href: "#brand" },
              { label: "Color System", href: "#colors" },
              { label: "Typography", href: "#typography" },
            ],
          },
          {
            title: "Components",
            links: [
              { label: "Buttons", href: "#buttons" },
              { label: "Form Controls", href: "#forms" },
              { label: "Cards & Tilt", href: "#cards" },
            ],
          },
          {
            title: "Interactive",
            links: [
              { label: "Feedback & Status", href: "#feedback" },
              { label: "Primitives", href: "#primitives" },
              { label: "Effects & Shell", href: "#layout-preview" },
              { label: "Assets & Badges", href: "#assets" },
            ],
          },
        ]}
      />
    </div>
  );
}
