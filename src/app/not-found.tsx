import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, Rocket } from "lucide-react";
import { AuroraGlow, Footer, Navbar, Starfield } from "@/components/layout";
import { Button } from "@/components/ui";
import { getPublicCampSettings } from "@/lib/supabase";

async function NotFoundFooter() {
  const settings = await getPublicCampSettings();
  return (
    <Footer
      contactEmail={settings.contactEmail}
      copyright={`© ${settings.campYear} ${settings.campName}. All rights reserved.`}
    />
  );
}

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-space-950 text-ink-50">
      <Starfield />
      <Navbar />

      <main className="relative z-10 -mt-[72px] flex flex-1 items-center justify-center overflow-x-clip px-4 pt-[calc(72px+4rem)] pb-16 sm:px-6">
        <AuroraGlow variant="hero" />

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center rounded-3xl px-6 py-12 text-center shadow-glow-sm glass-panel sm:px-10 sm:py-14">
          <Image
            src="/images/illustrations/astronaut-404.webp"
            alt="Young astronaut drifting playfully in deep space holding a glowing cyan compass near a small golden ringed planet"
            width={240}
            height={240}
            preload
            className="h-48 w-48 object-contain drop-shadow-[0_16px_36px_rgba(6,11,31,0.65)] sm:h-56 sm:w-56"
          />

          <p className="type-eyebrow mt-4">Error 404 · Off Course</p>

          <h1 className="type-h1 mt-3 text-ink-50">
            Houston, we have a{" "}
            <span className="text-gold-gradient">problem.</span>
          </h1>

          <p className="type-body mt-4 max-w-md text-ink-300">
            The coordinates you requested drifted out of orbit. Let&apos;s bring
            you safely back to mission control.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="lg"
              leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
              asChild
            >
              <Link href="/">Return to base</Link>
            </Button>

            <Button
              variant="secondary"
              size="lg"
              leadingIcon={<Compass className="size-5" aria-hidden="true" />}
              asChild
            >
              <Link href="/contact">Ask Mission Control</Link>
            </Button>
          </div>
        </div>
      </main>

      <Suspense fallback={<Footer />}>
        <NotFoundFooter />
      </Suspense>
    </div>
  );
}
