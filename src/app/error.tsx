"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw, Rocket } from "lucide-react";
import { AuroraGlow, BrandLogo } from "@/components/layout";
import { Button } from "@/components/ui";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden bg-space-950 px-4 py-16 text-ink-50 sm:px-6">
      <AuroraGlow variant="hero" />

      <div className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl px-6 py-10 text-center shadow-glow-sm glass-panel sm:px-10 sm:py-12">
        <BrandLogo variant="mark" size="md" className="mb-5" />

        <div
          aria-hidden="true"
          className="mb-5 inline-flex size-14 items-center justify-center rounded-2xl border border-danger/30 bg-danger/15 text-danger"
        >
          <AlertTriangle className="size-7" strokeWidth={1.75} />
        </div>

        <p className="type-eyebrow">Telemetry Interrupted</p>

        <h1 className="type-h2 mt-2 text-ink-50">
          Mission Control hit a small glitch.
        </h1>

        <p className="type-body mt-3 max-w-md text-ink-300">
          Something unexpected happened while loading this screen. Your data is
          safe — try relaunching or head back to base.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={reset}
            leadingIcon={<RotateCcw className="size-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            Try again
          </Button>

          <Button
            variant="secondary"
            size="md"
            leadingIcon={<Rocket className="size-4" aria-hidden="true" />}
            asChild
            className="w-full sm:w-auto"
          >
            <Link href="/">Return to base</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
