import { useId, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type EmptyStateVariant = "homework" | "badges" | "lost" | "svg";

const ILLUSTRATION_PRESETS: Record<
  Exclude<EmptyStateVariant, "svg">,
  { src: string; alt: string }
> = {
  homework: {
    src: "/images/illustrations/astronaut-empty-homework.webp",
    alt: "Friendly young astronaut floating in space reading a glowing cyan holographic mission clipboard next to a golden star",
  },
  badges: {
    src: "/images/illustrations/astronaut-empty-badges.webp",
    alt: "Curious young astronaut floating in starlight reaching toward a glowing golden hexagon science badge",
  },
  lost: {
    src: "/images/illustrations/astronaut-404.webp",
    alt: "Young astronaut drifting playfully in deep space holding a glowing cyan compass near a small golden ringed planet",
  },
};

export interface EmptyStateProps {
  /** Primary empty-state heading. */
  title: string;
  /** Helpful one-line description. */
  description?: string;
  /** Optional action button or link slot. */
  action?: ReactNode;
  /** Built-in astronaut illustration preset (default: "homework"). */
  variant?: EmptyStateVariant;
  /** Optional custom alt text override for the built-in WebP illustration. */
  illustrationAlt?: string;
  /** Optional custom illustration node overriding the built-in preset. */
  illustration?: ReactNode;
  /** Render inside a frosted glass container (default: true). */
  surface?: boolean;
  className?: string;
}

/**
 * Lightweight inline SVG astronaut fallback matching DESIGN.md §8
 * (navy/gold/cyan space explorer palette).
 */
export function AstronautIllustration({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const planetGradId = `isa-astro-planet-${uid}`;
  const visorGradId = `isa-astro-visor-${uid}`;
  const glowGradId = `isa-astro-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-32 w-40 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38D6F5" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#7C5CFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#060B1F" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={visorGradId}
          x1="72"
          y1="38"
          x2="108"
          y2="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38D6F5" />
          <stop offset="55%" stopColor="#0EA5C6" />
          <stop offset="100%" stopColor="#1A2660" />
        </linearGradient>
        <linearGradient
          id={planetGradId}
          x1="126"
          y1="20"
          x2="156"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFCB5C" />
          <stop offset="100%" stopColor="#D99A16" />
        </linearGradient>
      </defs>

      <circle cx="90" cy="70" r="60" fill={`url(#${glowGradId})`} />
      <ellipse
        cx="90"
        cy="74"
        rx="68"
        ry="24"
        transform="rotate(-14 90 74)"
        stroke="#38D6F5"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="4 5"
      />
      <circle cx="28" cy="38" r="2" fill="#F4F6FF" fillOpacity="0.8" />
      <circle cx="42" cy="108" r="1.5" fill="#38D6F5" fillOpacity="0.7" />
      <circle cx="152" cy="96" r="2" fill="#FFCB5C" fillOpacity="0.85" />
      <path
        d="M35 62L36.5 58L38 62L42 63.5L38 65L36.5 69L35 65L31 63.5L35 62Z"
        fill="#FFCB5C"
      />
      <circle cx="142" cy="34" r="11" fill={`url(#${planetGradId})`} />
      <ellipse
        cx="142"
        cy="35"
        rx="18"
        ry="4.5"
        transform="rotate(-18 142 35)"
        stroke="#38D6F5"
        strokeWidth="1.6"
        strokeOpacity="0.85"
      />
      <path
        d="M70 86C52 94 40 112 22 118"
        stroke="#A9B4D6"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <rect
        x="67"
        y="65"
        width="46"
        height="34"
        rx="10"
        fill="#1A2660"
        stroke="#26357A"
        strokeWidth="2"
      />
      <rect
        x="75"
        y="94"
        width="12"
        height="22"
        rx="6"
        transform="rotate(10 75 94)"
        fill="#E5ECFF"
      />
      <rect
        x="94"
        y="94"
        width="12"
        height="22"
        rx="6"
        transform="rotate(-12 94 94)"
        fill="#E5ECFF"
      />
      <rect
        x="71"
        y="110"
        width="14"
        height="7"
        rx="3.5"
        transform="rotate(10 71 110)"
        fill="#F5B935"
      />
      <rect
        x="97"
        y="110"
        width="14"
        height="7"
        rx="3.5"
        transform="rotate(-12 97 110)"
        fill="#F5B935"
      />
      <rect x="72" y="66" width="36" height="34" rx="12" fill="#F4F6FF" />
      <rect x="81" y="75" width="18" height="11" rx="3" fill="#111B45" />
      <circle cx="86" cy="80.5" r="2.2" fill="#38D6F5" />
      <rect x="91" y="79" width="5.5" height="3" rx="1.5" fill="#F5B935" />
      <rect
        x="55"
        y="66"
        width="20"
        height="10"
        rx="5"
        transform="rotate(24 55 66)"
        fill="#F4F6FF"
      />
      <rect
        x="104"
        y="56"
        width="22"
        height="10"
        rx="5"
        transform="rotate(-32 104 56)"
        fill="#F4F6FF"
      />
      <circle cx="56" cy="76" r="4.5" fill="#F5B935" />
      <circle cx="122" cy="51" r="4.5" fill="#F5B935" />
      <circle
        cx="90"
        cy="48"
        r="21"
        fill="#F4F6FF"
        stroke="#26357A"
        strokeWidth="2"
      />
      <rect
        x="75"
        y="37"
        width="30"
        height="21"
        rx="10"
        fill={`url(#${visorGradId})`}
      />
      <path
        d="M81 43.5C83 41 86.5 40 90 40.5"
        stroke="#F4F6FF"
        strokeOpacity="0.75"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="96.5" cy="43" r="1.6" fill="#F4F6FF" fillOpacity="0.65" />
      <path
        d="M90 27V19"
        stroke="#F5B935"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="90" cy="17.5" r="2.8" fill="#38D6F5" />
    </svg>
  );
}

/**
 * Reusable friendly empty state (DESIGN.md §8):
 * Glossy space-astronaut illustration + message + optional action slot.
 */
export function EmptyState({
  title,
  description,
  action,
  variant = "homework",
  illustrationAlt,
  illustration,
  surface = true,
  className,
}: EmptyStateProps) {
  const renderIllustration = () => {
    if (illustration) return illustration;
    if (variant === "svg") return <AstronautIllustration />;

    const preset = ILLUSTRATION_PRESETS[variant];
    return (
      <Image
        src={preset.src}
        alt={illustrationAlt ?? preset.alt}
        width={176}
        height={176}
        className="h-40 w-40 object-contain drop-shadow-[0_12px_28px_rgba(6,11,31,0.55)] sm:h-44 sm:w-44"
      />
    );
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        surface &&
          "rounded-2xl border border-white/10 bg-space-800/55 backdrop-blur-md",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-center">
        {renderIllustration()}
      </div>

      <h3 className="font-heading text-xl font-semibold text-ink-50 sm:text-2xl">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-md text-base leading-relaxed text-ink-300">
          {description}
        </p>
      )}

      {action && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
      )}
    </div>
  );
}
