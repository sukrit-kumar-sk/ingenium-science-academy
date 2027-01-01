export type AssetStatus = "ready" | "pending";
export type AssetSource = "nano-banana" | "svg-trace" | "rendered";

export type SubjectAssetKey =
  | "biology"
  | "chemistry"
  | "physics"
  | "earth-science"
  | "astronomy"
  | "medicine-health"
  | "materials-food"
  | "engineering-robotics"
  | "climate-environment"
  | "space-exploration";

export type IllustrationAssetKey =
  | "astronaut-404"
  | "astronaut-empty-homework"
  | "astronaut-empty-badges"
  | "login-explorer"
  | "hero-atom-fallback";

export type LogoConceptKey =
  | "concept-a-classic-orbital"
  | "concept-b-emblem-crest"
  | "concept-c-playful-spark";

export type SubjectIconName =
  | "Dna"
  | "FlaskConical"
  | "Magnet"
  | "Mountain"
  | "Telescope"
  | "HeartPulse"
  | "Atom"
  | "Bot"
  | "Leaf"
  | "Rocket";

export interface ReadyImageAsset {
  key: string;
  label: string;
  status: "ready";
  source: AssetSource;
  src: string;
  width: number;
  height: number;
  alt: string;
  fileSizeKb: number;
}

export interface PendingImageAsset {
  key: string;
  label: string;
  status: "pending";
  source: AssetSource;
  src: null;
  width: number;
  height: number;
  alt: string;
  pendingReason: string;
}

export interface ReadySubjectAsset extends ReadyImageAsset {
  key: SubjectAssetKey;
  group: "discover" | "apply";
  accentColor: string;
  iconName: SubjectIconName;
}

export interface PendingSubjectAsset extends PendingImageAsset {
  key: SubjectAssetKey;
  group: "discover" | "apply";
  accentColor: string;
  iconName: SubjectIconName;
}

export type SubjectAsset = ReadySubjectAsset | PendingSubjectAsset;

export interface IllustrationAsset extends ReadyImageAsset {
  key: IllustrationAssetKey;
  usage: string;
}

export interface LogoConceptAsset extends ReadyImageAsset {
  key: LogoConceptKey;
  conceptCode: "A" | "B" | "C";
  summary: string;
  selected?: boolean;
}

export interface FinalLogoAsset extends ReadyImageAsset {
  variant: "horizontal" | "stacked" | "mark" | "white";
  usage: string;
}

export interface BrandIconAsset extends ReadyImageAsset {
  purpose: string;
}

export const MANIFEST_PATH = "/manifest.webmanifest" as const;

/**
 * Subject illustration catalog (10/10 ready — 100% genuine Nano Banana transparent WebPs):
 * - 5 Week 1 Discover subjects + 5 Week 2 Apply subjects.
 */
export const SUBJECT_ASSETS: readonly SubjectAsset[] = [
  {
    key: "biology",
    label: "Biology",
    group: "discover",
    accentColor: "#34D399",
    iconName: "Dna",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/biology.webp",
    width: 800,
    height: 800,
    fileSizeKb: 88.6,
    alt: "Glossy 3D emerald and gold DNA double helix floating beside a stylized translucent microscope and glowing leaf",
  },
  {
    key: "chemistry",
    label: "Chemistry",
    group: "discover",
    accentColor: "#C084FC",
    iconName: "FlaskConical",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/chemistry.webp",
    width: 800,
    height: 800,
    fileSizeKb: 64.3,
    alt: "Glossy 3D glass Erlenmeyer lab flasks with luminous purple bubbling liquid and orbiting cyan molecular bonds",
  },
  {
    key: "physics",
    label: "Physics",
    group: "discover",
    accentColor: "#38D6F5",
    iconName: "Magnet",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/physics.webp",
    width: 800,
    height: 800,
    fileSizeKb: 94.0,
    alt: "Glossy 3D brushed-gold and electric-cyan horseshoe magnet with a luminous glass prism and glowing orbital rings",
  },
  {
    key: "earth-science",
    label: "Earth Science",
    group: "discover",
    accentColor: "#F59E0B",
    iconName: "Mountain",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/earth-science.webp",
    width: 800,
    height: 800,
    fileSizeKb: 109.3,
    alt: "Stylized 3D Earth geological cutaway revealing amber glowing core layers, crystal geode, and faceted mountain peaks",
  },
  {
    key: "astronomy",
    label: "Astronomy",
    group: "discover",
    accentColor: "#818CF8",
    iconName: "Telescope",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/astronomy.webp",
    width: 800,
    height: 800,
    fileSizeKb: 76.9,
    alt: "Sleek 3D cosmic indigo and gold space telescope floating beside a ringed planet and twinkling starlight",
  },
  {
    key: "medicine-health",
    label: "Medicine & Health",
    group: "apply",
    accentColor: "#34D399",
    iconName: "HeartPulse",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/medicine-health.webp",
    width: 800,
    height: 800,
    fileSizeKb: 83.3,
    alt: "Glossy 3D emerald holographic heart pulse floating beside a sleek gold-trimmed stethoscope and glowing biotech capsule",
  },
  {
    key: "materials-food",
    label: "Materials & Food Science",
    group: "apply",
    accentColor: "#C084FC",
    iconName: "Atom",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/materials-food.webp",
    width: 800,
    height: 800,
    fileSizeKb: 91.4,
    alt: "Glossy 3D luminous purple and brushed-gold molecular crystal lattice hovering beside a futuristic culinary lab sphere and glass beaker",
  },
  {
    key: "engineering-robotics",
    label: "Engineering & Robotics",
    group: "apply",
    accentColor: "#38D6F5",
    iconName: "Bot",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/engineering-robotics.webp",
    width: 800,
    height: 800,
    fileSizeKb: 110.8,
    alt: "Friendly glossy 3D futuristic lab robot accented in brushed gold and electric cyan with glowing gears and a luminous circuit core",
  },
  {
    key: "climate-environment",
    label: "Climate & Environment",
    group: "apply",
    accentColor: "#F59E0B",
    iconName: "Leaf",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/climate-environment.webp",
    width: 800,
    height: 800,
    fileSizeKb: 103.8,
    alt: "Glossy 3D amber and emerald clean-energy diorama featuring a sleek wind turbine, solar panel, and glowing leafy Earth",
  },
  {
    key: "space-exploration",
    label: "Space Exploration",
    group: "apply",
    accentColor: "#818CF8",
    iconName: "Rocket",
    status: "ready",
    source: "nano-banana",
    src: "/images/subjects/space-exploration.webp",
    width: 800,
    height: 800,
    fileSizeKb: 108.3,
    alt: "Glossy 3D cosmic indigo and gold futuristic rocket launching past a stylized cratered moon and orbiting satellite",
  },
] as const;

/**
 * Character, login, and 3D-hero fallback illustrations (all 5 genuine Nano Banana transparent WebPs).
 */
export const ILLUSTRATION_ASSETS: readonly IllustrationAsset[] = [
  {
    key: "astronaut-404",
    label: "Astronaut — 404 Lost in Space",
    usage: "Custom 404 error page (not-found.tsx)",
    status: "ready",
    source: "nano-banana",
    src: "/images/illustrations/astronaut-404.webp",
    width: 800,
    height: 800,
    fileSizeKb: 57.2,
    alt: "Playful young astronaut drifting in space holding a glowing cyan compass near a small ringed gold planet",
  },
  {
    key: "astronaut-empty-homework",
    label: "Astronaut — Empty Homework",
    usage: "EmptyState homework / mission queue placeholder",
    status: "ready",
    source: "nano-banana",
    src: "/images/illustrations/astronaut-empty-homework.webp",
    width: 800,
    height: 800,
    fileSizeKb: 56.0,
    alt: "Friendly young astronaut floating happily beside a glowing holographic mission clipboard and gold star",
  },
  {
    key: "astronaut-empty-badges",
    label: "Astronaut — Empty Badges",
    usage: "EmptyState badges / achievements placeholder",
    status: "ready",
    source: "nano-banana",
    src: "/images/illustrations/astronaut-empty-badges.webp",
    width: 800,
    height: 800,
    fileSizeKb: 50.5,
    alt: "Curious young astronaut reaching out toward a glowing floating gold hexagon science badge in starlight",
  },
  {
    key: "login-explorer",
    label: "Login Space Lab Viewport",
    usage: "Login split-screen visual panel (J5)",
    status: "ready",
    source: "nano-banana",
    src: "/images/illustrations/login-explorer.webp",
    width: 800,
    height: 800,
    fileSizeKb: 77.8,
    alt: "Modern space-science lab viewport framing glowing planets, a holographic golden atom, and floating lab instruments",
  },
  {
    key: "hero-atom-fallback",
    label: "3D Atom Hero Fallback",
    usage: "Static fallback for R3F 3D atom hero & prefers-reduced-motion",
    status: "ready",
    source: "nano-banana",
    src: "/images/illustrations/hero-atom-fallback.webp",
    width: 800,
    height: 800,
    fileSizeKb: 79.0,
    alt: "Glossy 3D glowing gold atom with lightbulb nucleus surrounded by three luminous orbital rings and electric cyan electrons",
  },
] as const;

/**
 * 3 Nano Banana logo concepts presented to the owner; Concept B (Mission Crest) was selected.
 */
export const LOGO_CONCEPT_ASSETS: readonly LogoConceptAsset[] = [
  {
    key: "concept-a-classic-orbital",
    conceptCode: "A",
    label: "Concept A — Classic Orbital",
    summary:
      "Clean geometric minimal flat emblem with three balanced gold orbits and a crisp glowing bulb filament center.",
    status: "ready",
    source: "nano-banana",
    src: "/images/logo-concepts/concept-a-classic-orbital.webp",
    width: 800,
    height: 800,
    fileSizeKb: 30.0,
    alt: "Logo Concept A: minimal geometric gold three-ring atom encircling a glowing lightbulb nucleus with cyan electrons on deep navy",
  },
  {
    key: "concept-b-emblem-crest",
    conceptCode: "B",
    label: "Concept B — Mission Crest",
    summary:
      "Owner-selected aerospace-inspired hexagonal mission crest featuring sweeping gold orbital paths, glowing cyan nodes, and a faceted lightbulb core.",
    status: "ready",
    source: "nano-banana",
    src: "/images/logo-concepts/concept-b-emblem-crest.webp",
    width: 800,
    height: 800,
    fileSizeKb: 47.3,
    selected: true,
    alt: "Owner-selected Logo Concept B: futuristic aerospace crest emblem with sweeping gold atom orbits, cyan electron nodes, and a central glowing lightbulb",
  },
  {
    key: "concept-c-playful-spark",
    conceptCode: "C",
    label: "Concept C — Playful Spark",
    summary:
      "Sleek rounded contemporary mark where the lightbulb silhouette organically forms the atom core with starlight sparks.",
    status: "ready",
    source: "nano-banana",
    src: "/images/logo-concepts/concept-c-playful-spark.webp",
    width: 800,
    height: 800,
    fileSizeKb: 22.4,
    alt: "Logo Concept C: rounded contemporary lightbulb-atom mark with warm gold orbital arcs, cyan electrons, and starlight sparks",
  },
] as const;

/**
 * Final production Concept B — Mission Crest SVG lockups with stylized "INGENIUM SCIENCE ACADEMY" wordmark.
 */
export const FINAL_LOGO_SLOTS: readonly FinalLogoAsset[] = [
  {
    key: "logo-horizontal",
    variant: "horizontal",
    label: "Horizontal Lockup SVG",
    usage: "Primary navbar, email headers, and documentation",
    status: "ready",
    source: "svg-trace",
    src: "/logo-horizontal.svg",
    width: 420,
    height: 128,
    fileSizeKb: 6.2,
    alt: "Ingenium Science Academy horizontal logo lockup pairing the Concept B Mission Crest with metallic gold INGENIUM and electric cyan SCIENCE ACADEMY wordmark",
  },
  {
    key: "logo-stacked",
    variant: "stacked",
    label: "Stacked Lockup SVG",
    usage: "Hero spotlight, footer, and completion certificate PDF",
    status: "ready",
    source: "svg-trace",
    src: "/logo-stacked.svg",
    width: 380,
    height: 232,
    fileSizeKb: 6.3,
    alt: "Ingenium Science Academy stacked logo lockup with the Concept B Mission Crest centered above stylized INGENIUM SCIENCE ACADEMY typography",
  },
  {
    key: "logo-mark",
    variant: "mark",
    label: "Mark-Only SVG",
    usage: "Compact brand badge, app icons, and loading accents",
    status: "ready",
    source: "svg-trace",
    src: "/logo-mark.svg",
    width: 128,
    height: 128,
    fileSizeKb: 4.91,
    alt: "Ingenium Science Academy Concept B Mission Crest emblem mark",
  },
  {
    key: "logo-white",
    variant: "white",
    label: "One-Color White SVG",
    usage: "Monochrome overlays, watermarks, and single-ink print",
    status: "ready",
    source: "svg-trace",
    src: "/logo-white.svg",
    width: 420,
    height: 128,
    fileSizeKb: 5.26,
    alt: "Ingenium Science Academy monochrome white horizontal logo lockup",
  },
] as const;

/**
 * Open Graph social share image (1200x630) wired into root metadata.
 */
export const OG_IMAGE_ASSET: ReadyImageAsset = {
  key: "og-image",
  label: "Open Graph Social Card",
  status: "ready",
  source: "rendered",
  src: "/images/og-image.png",
  width: 1200,
  height: 630,
  fileSizeKb: 117.58,
  alt: "Ingenium Science Academy social preview card with the Concept B Mission Crest, metallic gold INGENIUM wordmark, electric cyan SCIENCE ACADEMY label, and starry aurora frame",
};

/**
 * Favicon and PWA app icon set derived from the Concept B Mission Crest.
 */
export const BRAND_ICON_ASSETS: readonly BrandIconAsset[] = [
  {
    key: "favicon-16",
    label: "Favicon 16×16",
    purpose: "Browser tab icon (simplified small-size crest)",
    status: "ready",
    source: "rendered",
    src: "/favicon-16x16.png",
    width: 16,
    height: 16,
    fileSizeKb: 0.67,
    alt: "Ingenium Science Academy 16 by 16 pixel favicon",
  },
  {
    key: "favicon-32",
    label: "Favicon 32×32",
    purpose: "Retina browser tab & bookmark icon",
    status: "ready",
    source: "rendered",
    src: "/favicon-32x32.png",
    width: 32,
    height: 32,
    fileSizeKb: 1.93,
    alt: "Ingenium Science Academy 32 by 32 pixel favicon",
  },
  {
    key: "apple-touch-icon",
    label: "Apple Touch Icon",
    purpose: "iOS home screen tile (180×180)",
    status: "ready",
    source: "rendered",
    src: "/apple-touch-icon.png",
    width: 180,
    height: 180,
    fileSizeKb: 26.45,
    alt: "Ingenium Science Academy 180 by 180 pixel Apple touch icon",
  },
  {
    key: "icon-192",
    label: "PWA Icon 192×192",
    purpose: "Web app manifest standard icon",
    status: "ready",
    source: "rendered",
    src: "/icon-192.png",
    width: 192,
    height: 192,
    fileSizeKb: 28.54,
    alt: "Ingenium Science Academy 192 by 192 pixel web app icon",
  },
  {
    key: "icon-512",
    label: "PWA Icon 512×512",
    purpose: "Web app manifest high-resolution splash icon",
    status: "ready",
    source: "rendered",
    src: "/icon-512.png",
    width: 512,
    height: 512,
    fileSizeKb: 92.05,
    alt: "Ingenium Science Academy 512 by 512 pixel high-resolution web app icon",
  },
] as const;

/** All ready brand, illustration, and subject visual assets. */
export const ALL_READY_ASSETS: readonly ReadyImageAsset[] = [
  ...FINAL_LOGO_SLOTS,
  OG_IMAGE_ASSET,
  ...BRAND_ICON_ASSETS,
  ...LOGO_CONCEPT_ASSETS,
  ...ILLUSTRATION_ASSETS,
  ...SUBJECT_ASSETS.filter(
    (asset): asset is ReadySubjectAsset => asset.status === "ready"
  ),
];

export function getSubjectAsset(key: SubjectAssetKey): SubjectAsset {
  const found = SUBJECT_ASSETS.find((asset) => asset.key === key);
  if (!found) {
    throw new Error(`Unknown subject asset key: ${key}`);
  }
  return found;
}

export function getIllustrationAsset(
  key: IllustrationAssetKey
): IllustrationAsset {
  const found = ILLUSTRATION_ASSETS.find((asset) => asset.key === key);
  if (!found) {
    throw new Error(`Unknown illustration asset key: ${key}`);
  }
  return found;
}
