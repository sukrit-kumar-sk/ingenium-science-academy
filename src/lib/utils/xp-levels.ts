export type XpLevelKey =
  "cadet" | "explorer" | "scientist" | "pioneer" | "ingenium-legend";

export interface XpLevel {
  key: XpLevelKey;
  name: string;
  tier: 1 | 2 | 3 | 4 | 5;
  minXp: number;
  accentColor: string;
  tagline: string;
}

export interface XpProgress {
  xp: number;
  currentLevel: XpLevel;
  nextLevel: XpLevel | null;
  xpInCurrentLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
}

/**
 * XP level tiers matching DESIGN.md §8:
 * Cadet -> Explorer -> Scientist -> Pioneer -> Ingenium Legend.
 */
export const XP_LEVELS: readonly XpLevel[] = [
  {
    key: "cadet",
    name: "Cadet",
    tier: 1,
    minXp: 0,
    accentColor: "#A9B4D6",
    tagline: "Ready for liftoff",
  },
  {
    key: "explorer",
    name: "Explorer",
    tier: 2,
    minXp: 150,
    accentColor: "#38D6F5",
    tagline: "Charting new worlds of discovery",
  },
  {
    key: "scientist",
    name: "Scientist",
    tier: 3,
    minXp: 350,
    accentColor: "#34D399",
    tagline: "Testing bold ideas every day",
  },
  {
    key: "pioneer",
    name: "Pioneer",
    tier: 4,
    minXp: 600,
    accentColor: "#C084FC",
    tagline: "Turning discovery into real impact",
  },
  {
    key: "ingenium-legend",
    name: "Ingenium Legend",
    tier: 5,
    minXp: 900,
    accentColor: "#F5B935",
    tagline: "Master of the Ingenium cosmos",
  },
] as const;

function normalizeXp(xp: number): number {
  if (!Number.isFinite(xp) || xp < 0) {
    return 0;
  }
  return Math.floor(xp);
}

/** Returns the active XP level for a given total XP value. */
export function getXpLevel(xp: number): XpLevel {
  const safeXp = normalizeXp(xp);
  let current = XP_LEVELS[0];

  for (const level of XP_LEVELS) {
    if (safeXp >= level.minXp) {
      current = level;
    } else {
      break;
    }
  }

  return current;
}

/** Returns the next XP level above the current total XP, or null at max level. */
export function getNextXpLevel(xp: number): XpLevel | null {
  const current = getXpLevel(xp);
  const nextIndex = XP_LEVELS.findIndex((level) => level.key === current.key);
  if (nextIndex === -1 || nextIndex >= XP_LEVELS.length - 1) {
    return null;
  }
  return XP_LEVELS[nextIndex + 1];
}

/** Computes full XP progression metadata for rings, bars, and level chips. */
export function getXpProgress(xp: number): XpProgress {
  const safeXp = normalizeXp(xp);
  const currentLevel = getXpLevel(safeXp);
  const nextLevel = getNextXpLevel(safeXp);

  if (!nextLevel) {
    return {
      xp: safeXp,
      currentLevel,
      nextLevel: null,
      xpInCurrentLevel: safeXp - currentLevel.minXp,
      xpNeededForNext: 0,
      progressPercent: 100,
    };
  }

  const tierSpan = nextLevel.minXp - currentLevel.minXp;
  const xpInCurrentLevel = safeXp - currentLevel.minXp;
  const xpNeededForNext = Math.max(nextLevel.minXp - safeXp, 0);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((xpInCurrentLevel / tierSpan) * 100))
  );

  return {
    xp: safeXp,
    currentLevel,
    nextLevel,
    xpInCurrentLevel,
    xpNeededForNext,
    progressPercent,
  };
}
