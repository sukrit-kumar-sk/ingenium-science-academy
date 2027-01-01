import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  /** Small cyan uppercase eyebrow label (+12% tracking per DESIGN.md §4). */
  eyebrow?: string;
  /** Main heading text (Space Grotesk H1). */
  title: string;
  /**
   * Optional word or phrase to style with the gold gradient text.
   * If present inside `title`, that occurrence is highlighted inline;
   * otherwise it is appended after `title`.
   */
  highlight?: string;
  /** Muted subtitle copy below the heading. */
  subtitle?: ReactNode;
  /** Alignment (default: left). */
  align?: "left" | "center";
  /** Optional action buttons or controls rendered beside/below the header. */
  actions?: ReactNode;
  className?: string;
}

function renderTitleWithHighlight(title: string, highlight?: string) {
  if (!highlight) return title;

  const index = title.toLowerCase().indexOf(highlight.toLowerCase());
  const goldSpan = (text: string) => (
    <span className="text-gold-gradient">{text}</span>
  );

  if (index === -1) {
    return (
      <>
        {title} {goldSpan(highlight)}
      </>
    );
  }

  const before = title.slice(0, index);
  const match = title.slice(index, index + highlight.length);
  const after = title.slice(index + highlight.length);

  return (
    <>
      {before}
      {goldSpan(match)}
      {after}
    </>
  );
}

/**
 * Reusable page/section header (DESIGN.md §4):
 * Eyebrow label (cyan uppercase +12% tracking) + Space Grotesk H1 + muted subtitle.
 */
export function PageHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = "left",
  actions,
  className,
}: PageHeaderProps) {
  const isCentered = align === "center";

  return (
    <header
      className={cn(
        "flex flex-col gap-4",
        isCentered ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <p className="font-sans text-[13px] leading-[1.4] font-semibold tracking-[0.12em] text-cyan-400 uppercase">
          {eyebrow}
        </p>
      )}

      <h1 className="font-heading text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink-50 sm:text-[48px]">
        {renderTitleWithHighlight(title, highlight)}
      </h1>

      {subtitle && (
        <div
          className={cn(
            "max-w-prose text-[17px] leading-[1.65] text-ink-300 sm:text-[18px]",
            isCentered && "mx-auto"
          )}
        >
          {subtitle}
        </div>
      )}

      {actions && (
        <div
          className={cn(
            "mt-2 flex flex-wrap items-center gap-3",
            isCentered && "justify-center"
          )}
        >
          {actions}
        </div>
      )}
    </header>
  );
}
