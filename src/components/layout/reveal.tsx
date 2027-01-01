"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

const REVEAL_EASE = [0.2, 0.8, 0.2, 1] as const;

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Optional delay in seconds. */
  delay?: number;
  /** Vertical offset in px (default 24 per DESIGN.md §7). */
  y?: number;
  /** Duration in seconds (default 0.5 per DESIGN.md §7). */
  duration?: number;
}

/**
 * Scroll-triggered entrance reveal (DESIGN.md §7):
 * Fades up 24px + opacity 0 -> 1 over 500ms cubic-bezier(.2,.8,.2,1), once only.
 * Renders immediately with zero movement when prefers-reduced-motion is active.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  duration = 0.5,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration,
        delay,
        ease: REVEAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  /** Stagger interval in seconds (default 0.08 = 80ms per DESIGN.md §7). */
  stagger?: number;
  /** Initial delay before first child animates. */
  delayChildren?: number;
}

export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delayChildren = 0,
}: RevealGroupProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface RevealItemProps {
  children: ReactNode;
  className?: string;
  y?: number;
}

export function RevealItem({ children, className, y = 24 }: RevealItemProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: REVEAL_EASE,
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={cn(className)}>
      {children}
    </motion.div>
  );
}
