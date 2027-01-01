"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export type BrandLogoVariant = "horizontal" | "stacked" | "mark" | "white";
export type BrandLogoSize = "sm" | "md" | "lg";

export interface BrandMarkProps {
  /** Pixel size for width and height (minimum 24px per DESIGN.md §2). */
  size?: number;
  /** Render as one-color white mark. */
  monochrome?: boolean;
  className?: string;
}

/**
 * Concept B — Mission Crest SVG mark (DESIGN.md §2):
 * Double hexagonal violet + gold crest, electric cyan mission ring with sleek
 * left/right wings, faceted glowing cyan-and-gold lightbulb core, two sweeping
 * gold orbital arcs with glowing cyan electrons, and 4-point starlight sparks.
 */
export function BrandMark({
  size = 44,
  monochrome = false,
  className,
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const bgGlowId = `isa-crest-bg-${uid}`;
  const coreGlowId = `isa-crest-core-${uid}`;
  const goldGradId = `isa-crest-gold-${uid}`;
  const bulbStrokeId = `isa-crest-bulb-${uid}`;
  const orbitGradId = `isa-crest-orbit-${uid}`;

  const violetStroke = monochrome ? "#FFFFFF" : "#7C5CFF";
  const goldStroke = monochrome ? "#FFFFFF" : `url(#${goldGradId})`;
  const cyanStroke = monochrome ? "#FFFFFF" : "#38D6F5";
  const bulbStroke = monochrome ? "#FFFFFF" : `url(#${bulbStrokeId})`;
  const orbitStroke = monochrome ? "#FFFFFF" : `url(#${orbitGradId})`;
  const electronFill = monochrome ? "#FFFFFF" : "#38D6F5";
  const starFill = monochrome ? "#FFFFFF" : "#38D6F5";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={bgGlowId} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#1A2660" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#0A1230" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#060B1F" stopOpacity="0.96" />
        </radialGradient>
        <radialGradient id={coreGlowId} cx="50%" cy="46%" r="42%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="32%" stopColor="#38D6F5" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#38D6F5" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#38D6F5" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={goldGradId}
          x1="16"
          y1="12"
          x2="112"
          y2="116"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFCB5C" />
          <stop offset="52%" stopColor="#F5B935" />
          <stop offset="100%" stopColor="#D99A16" />
        </linearGradient>
        <linearGradient
          id={bulbStrokeId}
          x1="64"
          y1="38"
          x2="64"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E6FAFF" />
          <stop offset="45%" stopColor="#38D6F5" />
          <stop offset="100%" stopColor="#F5B935" />
        </linearGradient>
        <linearGradient
          id={orbitGradId}
          x1="22"
          y1="44"
          x2="106"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFCB5C" />
          <stop offset="50%" stopColor="#F5B935" />
          <stop offset="100%" stopColor="#FFCB5C" />
        </linearGradient>
      </defs>

      {/* Cosmic dark hexagon fill for full-color crest */}
      {!monochrome && (
        <polygon
          points="64,10 111,37 111,91 64,118 17,91 17,37"
          fill={`url(#${bgGlowId})`}
        />
      )}

      {/* Outer violet mission hexagon */}
      <polygon
        points="64,8 112.5,36 112.5,92 64,120 15.5,92 15.5,36"
        stroke={violetStroke}
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeOpacity={monochrome ? 0.95 : 1}
      />

      {/* Middle brushed gold hexagon */}
      <polygon
        points="64,13.5 107.8,38.8 107.8,89.2 64,114.5 20.2,89.2 20.2,38.8"
        stroke={goldStroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Inner electric cyan mission ring with top/bottom collar brackets */}
      <path
        d="M55 24.5H73L77.5 31.5A34.5 34.5 0 0 1 97.5 55M30.5 55A34.5 34.5 0 0 1 50.5 31.5L55 24.5"
        stroke={cyanStroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={monochrome ? 0.85 : 0.95}
      />
      <path
        d="M97.5 73A34.5 34.5 0 0 1 77.5 96.5L73 103.5H55L50.5 96.5A34.5 34.5 0 0 1 30.5 73"
        stroke={cyanStroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={monochrome ? 0.85 : 0.95}
      />

      {/* Left & right sleek NASA mission wings */}
      <g
        stroke={goldStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Left wing */}
        <path d="M5.5 60.5H26L30 64.5" />
        <path d="M10.5 65.5H23.5" />
        <path d="M15 70H26.5L30.5 74" />
        {/* Right wing */}
        <path d="M122.5 60.5H102L98 64.5" />
        <path d="M117.5 65.5H104.5" />
        <path d="M113 70H101.5L97.5 74" />
      </g>

      {/* Ambient cyan bulb halo (full color only) */}
      {!monochrome && (
        <circle cx="64" cy="58" r="22" fill={`url(#${coreGlowId})`} />
      )}

      {/* Faceted geodesic cyan lattice inside bulb dome */}
      <g
        stroke={cyanStroke}
        strokeWidth="1.1"
        strokeOpacity={monochrome ? 0.45 : 0.6}
        strokeLinejoin="round"
      >
        <path d="M49 54C55 48.5 73 48.5 79 54" />
        <path d="M49 62C55 67 73 67 79 62" />
        <path d="M55 43L64 56L73 43" />
        <path d="M50 56L64 44L78 56" />
        <path d="M53 68L64 56L75 68" />
      </g>

      {/* Central glowing lightbulb silhouette */}
      <path
        d="M64 39.5C53.8 39.5 46.5 47 46.5 56.8C46.5 63.2 49.8 68.1 53.5 72.1C55.4 74.1 56.4 76.5 56.8 79.5H71.2C71.6 76.5 72.6 74.1 74.5 72.1C78.2 68.1 81.5 63.2 81.5 56.8C81.5 47 74.2 39.5 64 39.5Z"
        stroke={bulbStroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Luminous energy filament inside bulb */}
      <path
        d="M59.5 76.5L56.5 59.5L60.8 61.5L64 58.2L67.2 61.5L71.5 59.5L68.5 76.5"
        stroke={monochrome ? "#FFFFFF" : "#F4F6FF"}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="64"
        cy="56"
        r="4.2"
        fill={monochrome ? "#FFFFFF" : "#E6FAFF"}
      />

      {/* Threaded metallic bulb screw base */}
      <g
        stroke={goldStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M56.5 83H71.5" />
        <path d="M57.5 87.2H70.5" />
        <path d="M59 91.4H69" />
        <path d="M61.2 95.2H66.8" />
      </g>

      {/* Two sweeping brushed-gold orbital arcs */}
      <g stroke={orbitStroke} strokeWidth="2.4" strokeLinecap="round">
        <ellipse
          cx="64"
          cy="66.5"
          rx="38.5"
          ry="13.5"
          transform="rotate(-33 64 66.5)"
        />
        <ellipse
          cx="64"
          cy="66.5"
          rx="38.5"
          ry="13.5"
          transform="rotate(33 64 66.5)"
        />
      </g>

      {/* Glowing cyan electron nodes along orbits */}
      <g>
        <circle cx="92" cy="54" r="4.1" fill={electronFill} />
        <circle cx="36" cy="79" r="3.8" fill={electronFill} />
        <circle cx="37" cy="53" r="3.1" fill={electronFill} />
        <circle cx="88" cy="80" r="3.3" fill={electronFill} />
        {!monochrome && (
          <>
            <circle cx="92" cy="54" r="1.7" fill="#FFFFFF" />
            <circle cx="36" cy="79" r="1.5" fill="#FFFFFF" />
            <circle cx="37" cy="53" r="1.2" fill="#FFFFFF" />
            <circle cx="88" cy="80" r="1.3" fill="#FFFFFF" />
          </>
        )}
      </g>

      {/* 4-point starlight sparks */}
      <g fill={starFill}>
        <path d="M64 26.8L65.1 29.9L68.2 31L65.1 32.1L64 35.2L62.9 32.1L59.8 31L62.9 29.9L64 26.8Z" />
        <path d="M78.5 34.5L79.5 37.2L82.2 38.2L79.5 39.2L78.5 41.9L77.5 39.2L74.8 38.2L77.5 37.2L78.5 34.5Z" />
        <path d="M34 61.5L35 64.2L37.7 65.2L35 66.2L34 68.9L33 66.2L30.3 65.2L33 64.2L34 61.5Z" />
        <path d="M95.5 63L96.3 65L98.3 65.8L96.3 66.6L95.5 68.6L94.7 66.6L92.7 65.8L94.7 65L95.5 63Z" />
      </g>
    </svg>
  );
}

export interface BrandLogoProps {
  /**
   * Lockup variant per DESIGN.md §2:
   * - horizontal: navbar default (Concept B Mission Crest left, stylized wordmark right)
   * - stacked: hero/footer/certificate (crest above divider & centered stylized wordmark)
   * - mark: favicon/spinner/icon only
   * - white: one-color white lockup
   */
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  /** Optional orientation override when using variant="white". */
  stacked?: boolean;
  className?: string;
}

const SIZE_CONFIG: Record<
  BrandLogoSize,
  {
    markSize: number;
    stackedMarkSize: number;
    titleClass: string;
    subtitleClass: string;
    diamondClass: string;
    gapClass: string;
  }
> = {
  sm: {
    markSize: 36,
    stackedMarkSize: 52,
    titleClass: "text-[17px] leading-none",
    subtitleClass: "text-[9px] leading-none",
    diamondClass: "size-1",
    gapClass: "gap-2.5",
  },
  md: {
    markSize: 44,
    stackedMarkSize: 66,
    titleClass: "text-[22px] leading-none",
    subtitleClass: "text-[10.5px] leading-none",
    diamondClass: "size-1.5",
    gapClass: "gap-3",
  },
  lg: {
    markSize: 56,
    stackedMarkSize: 82,
    titleClass: "text-[28px] leading-none",
    subtitleClass: "text-[12px] leading-none",
    diamondClass: "size-1.5",
    gapClass: "gap-3.5",
  },
};

export function BrandLogo({
  variant = "horizontal",
  size = "md",
  stacked = false,
  className,
}: BrandLogoProps) {
  const cfg = SIZE_CONFIG[size];
  const isWhite = variant === "white";
  const isStacked = variant === "stacked" || (isWhite && stacked);

  if (variant === "mark") {
    return (
      <span
        className={cn("inline-flex items-center justify-center", className)}
        role="img"
        aria-label="Ingenium Science Academy"
      >
        <BrandMark size={cfg.markSize} />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex select-none",
        isStacked
          ? "flex-col items-center gap-3 text-center"
          : cn("min-w-[140px] flex-row items-center", cfg.gapClass),
        className
      )}
    >
      <BrandMark
        size={isStacked ? cfg.stackedMarkSize : cfg.markSize}
        monochrome={isWhite}
      />

      <span
        className={cn(
          "flex flex-col",
          isStacked ? "items-center gap-1.5" : "items-start gap-1"
        )}
      >
        <span
          className={cn(
            "font-heading font-bold tracking-[0.06em] whitespace-nowrap uppercase",
            cfg.titleClass,
            isWhite
              ? "text-white"
              : "bg-gradient-to-b from-[#FFFDF5] via-gold-400 to-gold-500 bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(245,185,53,0.22)]"
          )}
        >
          INGENIUM
        </span>

        {isStacked && (
          <span
            aria-hidden="true"
            className={cn(
              "h-px w-full",
              isWhite
                ? "bg-gradient-to-r from-transparent via-white/70 to-transparent"
                : "bg-gradient-to-r from-transparent via-gold-500/80 to-cyan-400/80"
            )}
          />
        )}

        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            aria-hidden="true"
            className={cn(
              "inline-block shrink-0 rotate-45",
              cfg.diamondClass,
              isWhite ? "bg-white/80" : "bg-cyan-400"
            )}
          />
          <span
            className={cn(
              "font-sans font-semibold tracking-[0.22em] uppercase",
              cfg.subtitleClass,
              isWhite ? "text-white/90" : "text-cyan-400"
            )}
          >
            SCIENCE ACADEMY
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-block shrink-0 rotate-45",
              cfg.diamondClass,
              isWhite ? "bg-white/80" : "bg-cyan-400"
            )}
          />
        </span>
      </span>
    </span>
  );
}
