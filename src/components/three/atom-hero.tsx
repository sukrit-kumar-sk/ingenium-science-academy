"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { getIllustrationAsset } from "@/lib/assets";
import { cn } from "@/lib/utils";

const HERO_FALLBACK = getIllustrationAsset("hero-atom-fallback");

function StaticAtomFallback({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-radial from-gold-500/20 via-cyan-400/12 to-transparent blur-2xl"
      />
      <Image
        src={HERO_FALLBACK.src}
        alt={HERO_FALLBACK.alt}
        width={480}
        height={480}
        priority
        className="relative z-10 h-[86%] w-[86%] max-w-[440px] object-contain drop-shadow-[0_18px_42px_rgba(6,11,31,0.7)]"
      />
    </div>
  );
}

const LazyAtomHeroScene = dynamic(
  () => import("./atom-hero-scene").then((mod) => mod.AtomHeroScene),
  {
    ssr: false,
    loading: () => <StaticAtomFallback />,
  }
);

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export interface AtomHeroProps {
  className?: string;
}

/**
 * Interactive 3D Atom Hero wrapper (DESIGN.md §7, §9.1, §12):
 * - Lazy-loads React Three Fiber below LCP so initial paint stays instant.
 * - Renders our Nano Banana hero-atom-fallback.webp automatically when
 *   prefers-reduced-motion is active, WebGL is unavailable/lost, or on error.
 */
export function AtomHero({ className }: AtomHeroProps) {
  const framerReducedMotion = useReducedMotion();
  const [canRender3D, setCanRender3D] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const webglOk = detectWebGLSupport();

    const sync = () => {
      setIsMobile(mobileMq.matches);
      const reduced = Boolean(framerReducedMotion) || motionMq.matches;
      setCanRender3D(webglOk && !reduced);
    };

    sync();
    motionMq.addEventListener("change", sync);
    mobileMq.addEventListener("change", sync);
    return () => {
      motionMq.removeEventListener("change", sync);
      mobileMq.removeEventListener("change", sync);
    };
  }, [framerReducedMotion]);

  const show3D = canRender3D && !contextLost && !framerReducedMotion;

  return (
    <div
      className={cn(
        "relative mx-auto flex aspect-square w-full max-w-[340px] flex-col items-center justify-center sm:max-w-[420px] lg:max-w-[480px]",
        className
      )}
      role="img"
      aria-label={
        show3D
          ? "Interactive 3D glowing gold lightbulb atom with three orbiting electric cyan electrons. Move pointer to tilt or click to trigger a particle spark."
          : HERO_FALLBACK.alt
      }
    >
      {/* Atmospheric orbital ring glow behind the atom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-radial from-violet-500/20 via-cyan-400/10 to-transparent blur-3xl"
      />

      <div className="relative z-10 h-full w-full">
        {show3D ? (
          <WebGLErrorBoundary fallback={<StaticAtomFallback />}>
            <LazyAtomHeroScene
              isMobile={isMobile}
              onContextLost={() => setContextLost(true)}
            />
          </WebGLErrorBoundary>
        ) : (
          <StaticAtomFallback />
        )}
      </div>

      {show3D && (
        <p
          aria-hidden="true"
          className="pointer-events-none relative z-10 -mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-space-900/75 px-3 py-1 text-xs font-medium text-ink-300 backdrop-blur-md"
        >
          <Sparkles className="size-3.5 text-gold-400" />
          <span>
            {isMobile
              ? "Drag to spin · Tap to spark"
              : "Move to tilt · Click to spark"}
          </span>
        </p>
      )}
    </div>
  );
}
