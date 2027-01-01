"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RadioCardOption {
  value: string;
  title: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;
  meta?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioCardsProps {
  name: string;
  label?: string;
  options: RadioCardOption[];
  value?: string;
  onValueChange: (value: string) => void;
  columns?: 1 | 2 | 3;
  className?: string;
}

const gridColsMap: Record<NonNullable<RadioCardsProps["columns"]>, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-3",
};

/**
 * Large selectable cards per DESIGN.md §8 (e.g., division picker):
 * gold border + gold checkmark orb when selected, keyboard arrow navigable.
 */
export function RadioCards({
  name,
  label,
  options,
  value,
  onValueChange,
  columns = 3,
  className,
}: RadioCardsProps) {
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const enabledIndices = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let nextPos = currentPos;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextPos = (currentPos + 1) % enabledIndices.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextPos =
        (currentPos - 1 + enabledIndices.length) % enabledIndices.length;
    } else {
      return;
    }

    const nextIndex = enabledIndices[nextPos];
    onValueChange(options[nextIndex].value);
    itemRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label ?? name}
      data-slot="radio-cards"
      className={cn("grid gap-4", gridColsMap[columns], className)}
    >
      {options.map((option, index) => {
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={option.disabled}
            tabIndex={isSelected || (!value && index === 0) ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              "group relative flex cursor-pointer flex-col gap-3 rounded-2xl border p-6 text-left transition-all duration-200",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
              "disabled:cursor-not-allowed disabled:opacity-50",
              isSelected
                ? "border-gold-500 bg-space-700/80 shadow-glow-gold"
                : "border-white/10 bg-space-700/50 backdrop-blur-md hover:border-cyan-400/35 hover:bg-space-700/70"
            )}
          >
            {/* Top row: icon + selected checkmark orb */}
            <div className="flex items-start justify-between gap-3">
              {option.icon ? (
                <div
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors",
                    isSelected
                      ? "bg-gold-500/20 text-gold-400"
                      : "bg-cyan-400/15 text-cyan-400"
                  )}
                >
                  {option.icon}
                </div>
              ) : (
                <span />
              )}

              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border transition-all",
                  isSelected
                    ? "border-gold-500 bg-gold-500 text-space-950"
                    : "border-space-600 bg-space-900/60"
                )}
              >
                {isSelected && <Check className="size-3.5 stroke-[3]" />}
              </span>
            </div>

            <div className="space-y-1">
              <div className="font-heading text-lg font-semibold text-ink-50">
                {option.title}
              </div>
              {option.subtitle && (
                <div className="text-sm font-medium text-cyan-400">
                  {option.subtitle}
                </div>
              )}
              {option.description && (
                <p className="pt-1 text-sm leading-relaxed text-ink-300">
                  {option.description}
                </p>
              )}
            </div>

            {option.meta && <div className="mt-auto pt-2">{option.meta}</div>}
          </button>
        );
      })}
    </div>
  );
}
