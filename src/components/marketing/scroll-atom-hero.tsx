"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface ScrollAtomHeroProps {
  src?: string;
  alt?: string;
  className?: string;
}

/**
 * Apple.com-style scroll-driven Hero centerpiece (Option A):
 * Uses a high-resolution Higgsfield render on pure #000000 blended seamlessly
 * onto the aurora backdrop via mix-blend-screen (zero hard edges or halos).
 * Smoothly scales, drifts in parallax, and rotates as the user scrolls, plus
 * subtle pointer tilt on desktop — while fully honoring prefers-reduced-motion.
 */
export function ScrollAtomHero({
  src = "/images/scenes/hero-atom-centerpiece.webp",
  alt = "Glowing crystal-clear glass lightbulb atom encircled by gleaming brushed-gold orbital rings and luminous electric cyan electrons",
  className,
}: ScrollAtomHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Scroll-linked motion (Apple-style smooth depth parallax, scale & gentle turn)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const scrollY = useTransform(smoothProgress, [0, 1], [0, -72]);
  const scrollScale = useTransform(
    smoothProgress,
    [0, 0.7, 1],
    [1, 1.12, 1.04]
  );
  const scrollRotate = useTransform(smoothProgress, [0, 1], [0, 14]);
  const scrollOpacity = useTransform(
    smoothProgress,
    [0, 0.85, 1],
    [1, 0.92, 0.55]
  );

  // Subtle interactive mouse tilt on desktop
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 180,
    damping: 22,
  });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 22,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  if (!src || !src.trim()) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative mx-auto flex aspect-square w-full max-w-[360px] items-center justify-center sm:max-w-[440px] lg:max-w-[520px]",
        "[perspective:1100px]",
        className
      )}
    >
      {/* Ambient pulsing gold + cyan aura behind the lightbulb atom */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: [0.95, 1.06, 0.95],
                opacity: [0.45, 0.72, 0.45],
              }
        }
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-6 rounded-full bg-radial from-gold-500/28 via-cyan-400/14 to-transparent blur-3xl"
      />

      {/* Scroll-driven & pointer-reactive artwork wrapper */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: scrollY,
                scale: scrollScale,
                rotate: scrollRotate,
                opacity: scrollOpacity,
                rotateX: tiltX,
                rotateY: tiltY,
              }
        }
        className="relative z-10 h-full w-full will-change-transform"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -10, 0],
                }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-full w-full"
        >
          <Image
            src={src}
            alt={alt}
            fill
            preload
            fetchPriority="high"
            sizes="(max-width: 640px) 360px, (max-width: 1024px) 440px, 520px"
            className={cn(
              "object-contain select-none",
              // Screen blend makes pure black disappear seamlessly onto the aurora sky
              "mix-blend-screen",
              // Soft radial mask prevents any faint outer edge clipping
              "[mask-image:radial-gradient(circle_at_center,black_62%,transparent_98%)]"
            )}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
