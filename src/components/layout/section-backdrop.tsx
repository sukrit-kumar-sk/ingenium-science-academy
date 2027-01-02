"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface SectionBackdropProps {
  src: string;
  /** Tailwind opacity utility for the image layer (default: opacity-55). */
  imageClassName?: string;
  /** Alignment preset for the image (default: center). */
  position?: "center" | "bottom" | "top";
  /** Subtle scroll-linked parallax drift in px (default: 40). */
  parallax?: number;
  className?: string;
}

/**
 * Full-bleed edge-to-edge section background with subtle scroll parallax
 * and seamless top/bottom #060B1F fades so bands melt cleanly together.
 */
export function SectionBackdrop({
  src,
  imageClassName = "opacity-55",
  position = "center",
  parallax = 40,
  className,
}: SectionBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-parallax, parallax]
  );

  const objectPosition =
    position === "bottom"
      ? "object-bottom"
      : position === "top"
        ? "object-top"
        : "object-center";

  if (!src || !src.trim()) {
    return null;
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <motion.div
        style={{ y }}
        className="absolute inset-x-0 -inset-y-12 will-change-transform"
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          decoding="async"
          className={cn("object-cover", objectPosition, imageClassName)}
        />
      </motion.div>

      {/* Seamless top & bottom fades into space-950 so sections never show hard seams */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-space-950 via-space-950/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-space-950 via-space-950/60 to-transparent" />
    </div>
  );
}
