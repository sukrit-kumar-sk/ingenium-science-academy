import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        aria-invalid={error || props["aria-invalid"] || undefined}
        className={cn(
          "flex h-12 w-full rounded-xl border bg-space-800 px-4 text-base text-ink-50 transition-[border-color,box-shadow] duration-150",
          "placeholder:text-ink-500",
          "focus-visible:border-cyan-400 focus-visible:shadow-glow-cyan focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:bg-space-900/80 disabled:text-ink-500 disabled:opacity-70",
          error
            ? "border-danger focus-visible:border-danger focus-visible:shadow-[0_0_0_3px_rgba(248,113,113,0.22)]"
            : "border-space-600 hover:border-space-600/90",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
