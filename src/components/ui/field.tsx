import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

export interface FieldProps {
  id?: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Form field wrapper enforcing DESIGN.md §8: label strictly above input,
 * optional helper text, and friendly error message with icon below.
 */
export function Field({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div data-slot="field" className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {error ? (
        <FieldError id={id ? `${id}-error` : undefined}>{error}</FieldError>
      ) : hint ? (
        <FieldHint id={id ? `${id}-hint` : undefined}>{hint}</FieldHint>
      ) : null}
    </div>
  );
}

export function FieldHint({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="field-hint"
      className={cn("text-sm text-ink-300", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function FieldError({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn(
        "inline-flex items-start gap-1.5 text-sm font-medium text-danger",
        className
      )}
      {...props}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
