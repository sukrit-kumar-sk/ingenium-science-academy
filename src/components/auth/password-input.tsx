"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface PasswordInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  error?: boolean;
  /** Larger 56px height & 18px text for kid-friendly student login (DESIGN.md §4). */
  kidFriendly?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { error = false, kidFriendly = false, className, ...props },
    ref
  ) {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          error={error}
          className={cn(
            "pr-12",
            kidFriendly && "h-14 text-[18px] placeholder:text-[16px]",
            className
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className={cn(
            "absolute top-1/2 right-1.5 inline-flex -translate-y-1/2 items-center justify-center rounded-lg text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
            kidFriendly ? "size-11" : "size-10"
          )}
        >
          {visible ? (
            <EyeOff className="size-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);
