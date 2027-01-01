"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { AtomSpinner } from "./atom-spinner";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap",
    "transition-all duration-150 ease-out select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
    "disabled:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "btn-shine bg-gold-shine text-space-950 shadow-glow-gold",
          "hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_0_30px_rgba(245,185,53,0.5)]",
          "active:translate-y-0 active:scale-[0.97]",
        ].join(" "),
        secondary: [
          "border border-cyan-400 bg-transparent text-cyan-400",
          "hover:bg-cyan-400/10 hover:shadow-glow-cyan",
          "active:scale-[0.97]",
        ].join(" "),
        ghost: [
          "bg-transparent text-ink-300",
          "hover:bg-space-800/75 hover:text-ink-50",
          "active:scale-[0.98]",
        ].join(" "),
        danger: [
          "border border-danger/80 bg-transparent text-danger",
          "hover:bg-danger/15 hover:border-danger",
          "active:scale-[0.97]",
        ].join(" "),
      },
      size: {
        sm: "h-10 px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
        md: "h-12 px-6 text-base [&_svg:not([class*='size-'])]:size-5",
        default: "h-12 px-6 text-base [&_svg:not([class*='size-'])]:size-5",
        lg: "h-[52px] px-7 text-base [&_svg:not([class*='size-'])]:size-5",
        student:
          "h-14 px-8 text-[20px] font-bold tracking-tight [&_svg:not([class*='size-'])]:size-6",
        icon: "size-11 p-0 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-9 p-0 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      leadingIcon,
      trailingIcon,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const leadingNode = loading ? (
      <AtomSpinner
        size={size === "student" ? "md" : "sm"}
        decorative
        className={
          variant === "primary" || !variant
            ? "[&_ellipse]:text-space-950/80"
            : undefined
        }
      />
    ) : (
      leadingIcon
    );

    const trailingNode = !loading ? trailingIcon : null;

    const stateClasses = loading
      ? "cursor-wait opacity-90"
      : "disabled:opacity-50";

    if (asChild) {
      const childElement =
        React.isValidElement<{ children?: React.ReactNode }>(children) &&
        (leadingNode || trailingNode)
          ? React.cloneElement(
              children,
              undefined,
              <>
                {leadingNode}
                <span>{children.props.children}</span>
                {trailingNode}
              </>
            )
          : children;

      return (
        <Slot
          ref={ref}
          data-slot="button"
          data-loading={loading ? "true" : undefined}
          className={cn(
            buttonVariants({ variant, size }),
            stateClasses,
            className
          )}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          {...props}
        >
          {childElement}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        data-slot="button"
        data-loading={loading ? "true" : undefined}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          buttonVariants({ variant, size }),
          stateClasses,
          className
        )}
        {...props}
      >
        {leadingNode}
        <span>{children}</span>
        {trailingNode}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
