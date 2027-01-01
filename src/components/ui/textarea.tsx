import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error = false, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        aria-invalid={error || props["aria-invalid"] || undefined}
        className={cn(
          "flex min-h-[120px] w-full rounded-xl border bg-space-800 px-4 py-3 text-base leading-relaxed text-ink-50 transition-[border-color,box-shadow] duration-150",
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
Textarea.displayName = "Textarea";

export { Textarea };
