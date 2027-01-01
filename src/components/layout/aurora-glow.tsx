import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface AuroraGlowProps {
  /** Intensity/placement preset. */
  variant?: "hero" | "section" | "subtle";
  /** Include a soft gold center-top accent blob. */
  showGold?: boolean;
  className?: string;
}

const MASK_STYLES: Record<
  NonNullable<AuroraGlowProps["variant"]>,
  CSSProperties
> = {
  hero: {
    maskImage:
      "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
    WebkitMaskImage:
      "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
  },
  section: {
    maskImage:
      "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
    WebkitMaskImage:
      "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
  },
  subtle: {
    maskImage:
      "radial-gradient(ellipse 85% 85% at 50% 50%, #000 45%, transparent 100%)",
    WebkitMaskImage:
      "radial-gradient(ellipse 85% 85% at 50% 50%, #000 45%, transparent 100%)",
  },
};

/**
 * Reusable atmospheric blurred aurora blobs (DESIGN.md §3 & §6):
 * violet-500 20% top-left, cyan-400 15% bottom-right, optional subtle gold accent.
 * Soft edge fade masks ensure blobs melt seamlessly into space-950 with zero hard seams.
 */
export function AuroraGlow({
  variant = "hero",
  showGold = true,
  className,
}: AuroraGlowProps) {
  const isSubtle = variant === "subtle";
  const isSection = variant === "section";

  return (
    <div
      aria-hidden="true"
      style={MASK_STYLES[variant]}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {/* Top-left violet aurora blob */}
      <div
        className={cn(
          "absolute rounded-full blur-[96px]",
          isSubtle
            ? "-top-20 -left-20 h-64 w-64 bg-violet-500/12"
            : isSection
              ? "-top-12 -left-24 h-80 w-80 bg-violet-500/18 sm:h-[26rem] sm:w-[26rem]"
              : "-top-28 -left-28 h-96 w-96 bg-violet-500/20 sm:h-[34rem] sm:w-[34rem]"
        )}
      />

      {/* Bottom-right cyan aurora blob */}
      <div
        className={cn(
          "absolute rounded-full blur-[96px]",
          isSubtle
            ? "-right-20 -bottom-20 h-64 w-64 bg-cyan-400/10"
            : isSection
              ? "-right-24 -bottom-12 h-80 w-80 bg-cyan-400/15 sm:h-[26rem] sm:w-[26rem]"
              : "-right-28 bottom-0 h-96 w-96 bg-cyan-400/15 sm:h-[32rem] sm:w-[32rem]"
        )}
      />

      {/* Optional subtle gold warmth */}
      {showGold && (
        <div
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[96px]",
            isSubtle
              ? "h-48 w-48 bg-gold-500/8"
              : "h-72 w-72 bg-gold-500/10 sm:h-96 sm:w-96"
          )}
        />
      )}
    </div>
  );
}
