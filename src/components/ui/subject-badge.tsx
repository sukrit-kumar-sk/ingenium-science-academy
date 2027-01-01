import * as React from "react";
import { Lock, Sparkles, Star } from "lucide-react";
import { cn, getXpLevel, type XpLevel } from "@/lib/utils";

export interface SubjectBadgeProps {
  label: string;
  icon: React.ReactNode;
  accentColor?: string;
  earned: boolean;
  unlockHint?: string;
  size?: "sm" | "md" | "lg";
  earnedDate?: string;
  showLabel?: boolean;
  className?: string;
}

const badgeSizeConfig: Record<
  NonNullable<SubjectBadgeProps["size"]>,
  {
    hexBox: string;
    iconBox: string;
    lockBox: string;
    lockIcon: string;
    labelText: string;
    hintText: string;
  }
> = {
  sm: {
    hexBox: "h-[82px] w-[74px]",
    iconBox: "[&_svg]:size-6",
    lockBox: "size-6 -bottom-0.5 right-0.5",
    lockIcon: "size-3",
    labelText: "text-xs",
    hintText: "text-[11px]",
  },
  md: {
    hexBox: "h-[110px] w-[100px]",
    iconBox: "[&_svg]:size-8",
    lockBox: "size-7 bottom-0 right-1",
    lockIcon: "size-3.5",
    labelText: "text-sm",
    hintText: "text-xs",
  },
  lg: {
    hexBox: "h-[138px] w-[124px]",
    iconBox: "[&_svg]:size-10",
    lockBox: "size-8 bottom-0.5 right-1.5",
    lockIcon: "size-4",
    labelText: "text-base",
    hintText: "text-xs",
  },
};

/**
 * Hexagonal achievement badge per DESIGN.md §8:
 * - Earned: gold-shine hex border, faceted glass highlight, subject-accent interior glow, outer gold glow.
 * - Locked: muted slate hex silhouette, dimmed icon, lock badge overlay, and unlock hint.
 */
export function SubjectBadge({
  label,
  icon,
  accentColor = "#38D6F5",
  earned,
  unlockHint,
  size = "md",
  earnedDate,
  showLabel = true,
  className,
}: SubjectBadgeProps) {
  const uid = React.useId().replace(/:/g, "");
  const goldGradId = `badge-gold-${uid}`;
  const interiorGradId = `badge-interior-${uid}`;
  const sheenGradId = `badge-sheen-${uid}`;

  const sizing = badgeSizeConfig[size];
  const ariaLabel = earned
    ? `${label} badge — earned${earnedDate ? ` on ${earnedDate}` : ""}`
    : `${label} badge — locked${unlockHint ? `. ${unlockHint}` : ""}`;

  return (
    <div
      data-slot="subject-badge"
      data-earned={earned ? "true" : "false"}
      role="img"
      aria-label={ariaLabel}
      className={cn(
        "group inline-flex flex-col items-center text-center select-none",
        className
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center",
          sizing.hexBox,
          earned &&
            "drop-shadow-[0_0_16px_rgba(245,185,53,0.34)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-1"
        )}
      >
        <svg
          viewBox="0 0 120 132"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="size-full overflow-visible"
        >
          <defs>
            <linearGradient
              id={goldGradId}
              x1="12"
              y1="8"
              x2="108"
              y2="124"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFCB5C" />
              <stop offset="50%" stopColor="#F5B935" />
              <stop offset="100%" stopColor="#D99A16" />
            </linearGradient>

            <radialGradient
              id={interiorGradId}
              cx="50%"
              cy="42%"
              r="60%"
              fx="50%"
              fy="38%"
            >
              <stop
                offset="0%"
                stopColor={earned ? accentColor : "#6B7699"}
                stopOpacity={earned ? 0.36 : 0.14}
              />
              <stop
                offset="65%"
                stopColor={earned ? accentColor : "#1A2660"}
                stopOpacity={earned ? 0.14 : 0.45}
              />
              <stop offset="100%" stopColor="#0A1230" stopOpacity="0.96" />
            </radialGradient>

            <linearGradient
              id={sheenGradId}
              x1="18"
              y1="12"
              x2="88"
              y2="92"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Outer hexagon frame */}
          <path
            d="M60 4 L112 34 L112 98 L60 128 L8 98 L8 34 Z"
            fill={earned ? `url(#${goldGradId})` : "#1A2660"}
            stroke={earned ? `url(#${goldGradId})` : "#3B4A8A"}
            strokeWidth={earned ? 2 : 1.75}
            strokeLinejoin="round"
            strokeDasharray={earned ? undefined : "5 4"}
            opacity={earned ? 1 : 0.72}
          />

          {/* Inner hexagon background with subject-accent radial glow */}
          <path
            d="M60 11 L106 37.5 L106 94.5 L60 121 L14 94.5 L14 37.5 Z"
            fill="#0A1230"
            strokeLinejoin="round"
          />
          <path
            d="M60 11 L106 37.5 L106 94.5 L60 121 L14 94.5 L14 37.5 Z"
            fill={`url(#${interiorGradId})`}
            stroke={earned ? "rgba(255,255,255,0.2)" : "rgba(169,180,214,0.12)"}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Faceted upper glass highlight for earned badges */}
          {earned && (
            <path
              d="M60 12 L105 38 L60 64 L15 38 Z"
              fill={`url(#${sheenGradId})`}
            />
          )}

          {/* Top apex gold spark on earned badges */}
          {earned && (
            <circle cx="60" cy="19" r="2.4" fill="#FFCB5C" opacity="0.95" />
          )}
        </svg>

        {/* Centered subject icon */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center",
            sizing.iconBox,
            earned ? "" : "text-ink-500 opacity-35 grayscale"
          )}
          style={
            earned
              ? {
                  color: accentColor,
                  filter: `drop-shadow(0 0 10px color-mix(in srgb, ${accentColor} 55%, transparent))`,
                }
              : undefined
          }
        >
          {icon}
        </div>

        {/* Lock indicator overlay for locked badges */}
        {!earned && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute flex items-center justify-center rounded-full border border-space-600 bg-space-900 text-ink-300 shadow-sm",
              sizing.lockBox
            )}
          >
            <Lock className={sizing.lockIcon} />
          </span>
        )}
      </div>

      {showLabel && (
        <div className="mt-2.5 flex max-w-[144px] flex-col items-center gap-0.5">
          <span
            className={cn(
              "font-heading leading-snug font-semibold",
              sizing.labelText,
              earned ? "text-ink-50" : "text-ink-300"
            )}
          >
            {label}
          </span>

          {earned && earnedDate ? (
            <span className={cn("text-gold-400", sizing.hintText)}>
              {earnedDate}
            </span>
          ) : !earned && unlockHint ? (
            <span className={cn("leading-snug text-ink-500", sizing.hintText)}>
              {unlockHint}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

export interface XpLevelBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  xp?: number;
  level?: XpLevel;
  showXp?: boolean;
  size?: "sm" | "md";
}

/**
 * Compact XP tier badge styled per DESIGN.md §8.
 * Highlights the highest tier (Ingenium Legend) with a subtle gold glow.
 */
export function XpLevelBadge({
  xp = 0,
  level,
  showXp = false,
  size = "md",
  className,
  ...props
}: XpLevelBadgeProps) {
  const resolvedLevel = level ?? getXpLevel(xp);
  const isLegend = resolvedLevel.key === "ingenium-legend";

  return (
    <span
      data-slot="xp-level-badge"
      data-tier={resolvedLevel.tier}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
        isLegend && "shadow-[0_0_16px_rgba(245,185,53,0.3)]",
        className
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${resolvedLevel.accentColor} 15%, transparent)`,
        borderColor: `color-mix(in srgb, ${resolvedLevel.accentColor} 40%, transparent)`,
        color: resolvedLevel.accentColor,
      }}
      {...props}
    >
      {isLegend ? (
        <Sparkles
          className={size === "sm" ? "size-3.5" : "size-4"}
          aria-hidden="true"
        />
      ) : (
        <Star
          className={size === "sm" ? "size-3.5" : "size-4"}
          aria-hidden="true"
        />
      )}
      <span className="font-heading">{resolvedLevel.name}</span>
      {showXp && (
        <span className="type-num ml-0.5 text-ink-50/90">
          · {Math.max(0, Math.floor(xp))} XP
        </span>
      )}
    </span>
  );
}
