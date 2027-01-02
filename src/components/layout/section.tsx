import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AuroraGlow } from "./aurora-glow";
import { BlueprintGrid } from "./blueprint-grid";
import { Reveal } from "./reveal";
import { SectionBackdrop, type SectionBackdropProps } from "./section-backdrop";

export type SectionSpacing = "default" | "compact" | "hero" | "none";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Vertical rhythm preset (default: 64px mobile / 96px desktop per DESIGN.md §5). */
  spacing?: SectionSpacing;
  /** Add atmospheric aurora glow backdrop behind this section. */
  aurora?: boolean;
  /** Add faint lab blueprint grid backdrop behind this section. */
  blueprint?: boolean;
  /** Wrap inner content with scroll Reveal animation. */
  reveal?: boolean;
  /** Optional full-bleed parallax Higgsfield background image for this section. */
  backdrop?: SectionBackdropProps;
  /** Optional class override on the max-w-[1200px] inner container. */
  containerClassName?: string;
}

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  default: "py-16 md:py-24",
  compact: "py-10 md:py-16",
  hero: "pt-24 pb-16 md:pt-32 md:pb-24",
  none: "",
};

/**
 * Consistent 1200px max-width section container with 96px desktop / 64px mobile
 * vertical rhythm and optional blueprint or aurora backdrops (DESIGN.md §5–§6).
 */
export function Section({
  children,
  spacing = "default",
  aurora = false,
  blueprint = false,
  reveal = false,
  backdrop,
  className,
  containerClassName,
  ...props
}: SectionProps) {
  const content = (
    <div
      className={cn(
        "relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6",
        containerClassName
      )}
    >
      {children}
    </div>
  );

  return (
    <section
      className={cn(
        "relative overflow-x-clip overflow-y-hidden",
        SPACING_CLASSES[spacing],
        className
      )}
      {...props}
    >
      {backdrop && <SectionBackdrop {...backdrop} />}
      {aurora && <AuroraGlow variant="section" />}
      {blueprint && <BlueprintGrid />}
      {reveal ? <Reveal>{content}</Reveal> : content}
    </section>
  );
}
