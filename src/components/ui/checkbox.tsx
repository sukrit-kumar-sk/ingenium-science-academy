"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
> {
  label?: React.ReactNode;
  description?: string;
}

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, label, description, id, ...props }, ref) => {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;

  const box = (
    <CheckboxPrimitive.Root
      ref={ref}
      id={checkboxId}
      data-slot="checkbox"
      className={cn(
        "peer flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-space-600 bg-space-800 transition-all duration-150",
        "hover:border-cyan-400/70",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
        "data-[state=checked]:border-gold-500 data-[state=checked]:bg-gold-500 data-[state=checked]:text-space-950 data-[state=checked]:shadow-[0_0_12px_rgba(245,185,53,0.4)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="size-4 stroke-[3]" aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label && !description) {
    return box;
  }

  return (
    <div className="flex min-h-11 items-start gap-3">
      <div className="pt-0.5">{box}</div>
      <div className="flex flex-col gap-0.5">
        {label && (
          <label
            htmlFor={checkboxId}
            className="cursor-pointer text-base leading-snug font-medium text-ink-50 select-none"
          >
            {label}
          </label>
        )}
        {description && (
          <p className="text-sm leading-relaxed text-ink-300">{description}</p>
        )}
      </div>
    </div>
  );
});
Checkbox.displayName = "Checkbox";

export { Checkbox };
