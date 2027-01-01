import { AuroraGlow } from "@/components/layout";
import { AtomSpinner } from "@/components/ui";

export default function LoadingPage() {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden bg-space-950 px-4 text-ink-50">
      <AuroraGlow variant="subtle" />

      <div className="relative z-10 flex flex-col items-center gap-5 text-center">
        <AtomSpinner size="xl" label="Loading Ingenium Science Academy" />
        <p className="font-heading text-sm font-semibold tracking-[0.14em] text-cyan-400 uppercase">
          Preparing Mission Control…
        </p>
      </div>
    </main>
  );
}
