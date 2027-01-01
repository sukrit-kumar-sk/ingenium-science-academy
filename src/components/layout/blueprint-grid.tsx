import { cn } from "@/lib/utils";

export interface BlueprintGridProps {
  /** Optional subtle coordinate accent tint. */
  variant?: "default" | "dense";
  className?: string;
}

/**
 * Subtle lab blueprint grid overlay (DESIGN.md §6):
 * rgba(56,214,245,.05) at 48px spacing with a soft radial edge fade.
 */
export function BlueprintGrid({
  variant = "default",
  className,
}: BlueprintGridProps) {
  const cellSize = variant === "dense" ? "32px" : "48px";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 select-none",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(56, 214, 245, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 214, 245, 0.05) 1px, transparent 1px)",
        backgroundSize: `${cellSize} ${cellSize}`,
        maskImage:
          "radial-gradient(ellipse 80% 75% at 50% 50%, #000 55%, transparent 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 80% 75% at 50% 50%, #000 55%, transparent 100%)",
      }}
    />
  );
}
