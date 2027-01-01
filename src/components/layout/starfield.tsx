"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  layer: 0 | 1 | 2;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

export interface StarfieldProps {
  /** Render fixed across the viewport (default) or contained inside a relative parent. */
  contained?: boolean;
  /** Star density multiplier (default 1). */
  density?: number;
  className?: string;
}

const LAYER_SPEEDS = [0.04, 0.09, 0.16] as const;
const LAYER_PARALLAX = [6, 14, 24] as const;
const LAYER_SCROLL = [0.03, 0.07, 0.13] as const;

/** Simple deterministic PRNG so star placement is balanced and crisp. */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createStars(width: number, height: number, density: number): Star[] {
  const area = width * height;
  const baseCount = Math.round((area / 9000) * density);
  const count = Math.max(45, Math.min(220, baseCount));
  const rand = mulberry32(20270712);
  const stars: Star[] = [];

  for (let i = 0; i < count; i++) {
    const roll = rand();
    const layer: 0 | 1 | 2 = roll < 0.5 ? 0 : roll < 0.82 ? 1 : 2;
    const radius =
      layer === 0
        ? 0.75 + rand() * 0.45
        : layer === 1
          ? 1.05 + rand() * 0.55
          : 1.45 + rand() * 0.6;
    const baseAlpha = 0.3 + rand() * 0.5; // 30-80% opacity per DESIGN.md §6

    const tintRoll = rand();
    const color =
      tintRoll > 0.94
        ? "255, 203, 92" // subtle gold star
        : tintRoll > 0.88
          ? "56, 214, 245" // subtle cyan star
          : "244, 246, 255"; // crisp white star

    stars.push({
      x: rand() * width,
      y: rand() * height,
      radius,
      baseAlpha,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.4 + rand() * 0.9,
      layer,
      color,
    });
  }

  return stars;
}

/**
 * Full-page starfield canvas (DESIGN.md §6):
 * 3 parallax layers of 1-2px stars, gentle drift, subtle mouse/scroll parallax,
 * rare shooting star (~every 20s). Renders a crisp static starfield with zero
 * animation loop when prefers-reduced-motion is active.
 */
export function Starfield({
  contained = false,
  density = 1,
  className,
}: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framerReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = Boolean(framerReducedMotion) || mediaQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let rafId: number | null = null;
    let shootingStar: ShootingStar | null = null;
    let nextShootingStarAt = performance.now() + 16000 + Math.random() * 8000;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let scrollY = window.scrollY;
    let lastTime = performance.now();

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        ctx.fillStyle = `rgba(${star.color}, ${star.baseAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = contained
        ? canvas.parentElement?.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };

      width = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
      height = Math.max(1, Math.floor(rect?.height ?? window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = createStars(width, height, density);
      drawStatic();
    };

    const spawnShootingStar = () => {
      const startX = width * (0.15 + Math.random() * 0.7);
      const startY = height * (0.05 + Math.random() * 0.35);
      const angle = Math.PI / 6 + Math.random() * (Math.PI / 10);
      const speed = 520 + Math.random() * 240;
      shootingStar = {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 90 + Math.random() * 50,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.35,
      };
    };

    const tick = (now: number) => {
      if (reducedMotion) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Smoothly ease pointer offset
      pointerX += (targetPointerX - pointerX) * 0.04;
      pointerY += (targetPointerY - pointerY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        // Gentle upward-left drift
        star.y -= LAYER_SPEEDS[star.layer] * dt * 60;
        star.x -= LAYER_SPEEDS[star.layer] * 0.35 * dt * 60;

        if (star.y < -4) star.y = height + 4;
        if (star.x < -4) star.x = width + 4;

        const parallaxX = pointerX * LAYER_PARALLAX[star.layer];
        const parallaxY =
          pointerY * LAYER_PARALLAX[star.layer] -
          (contained ? 0 : (scrollY * LAYER_SCROLL[star.layer]) % height);

        const drawX = (((star.x + parallaxX) % width) + width) % width;
        const drawY = (((star.y + parallaxY) % height) + height) % height;

        const twinkle =
          0.82 +
          0.18 * Math.sin(now * 0.001 * star.twinkleSpeed + star.twinklePhase);
        const alpha = Math.max(0.2, Math.min(0.85, star.baseAlpha * twinkle));

        ctx.fillStyle = `rgba(${star.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rare shooting star (~every 20s)
      if (!shootingStar && now >= nextShootingStarAt) {
        spawnShootingStar();
      }

      if (shootingStar) {
        shootingStar.life += dt;
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;

        const progress = shootingStar.life / shootingStar.maxLife;
        const fade = Math.sin(Math.min(1, progress) * Math.PI);
        const mag = Math.hypot(shootingStar.vx, shootingStar.vy);
        const tailX =
          shootingStar.x - (shootingStar.vx / mag) * shootingStar.length;
        const tailY =
          shootingStar.y - (shootingStar.vy / mag) * shootingStar.length;

        const grad = ctx.createLinearGradient(
          shootingStar.x,
          shootingStar.y,
          tailX,
          tailY
        );
        grad.addColorStop(
          0,
          `rgba(244, 246, 255, ${(0.85 * fade).toFixed(3)})`
        );
        grad.addColorStop(
          0.35,
          `rgba(56, 214, 245, ${(0.45 * fade).toFixed(3)})`
        );
        grad.addColorStop(1, "rgba(56, 214, 245, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        if (shootingStar.life >= shootingStar.maxLife) {
          shootingStar = null;
          nextShootingStarAt = now + 18000 + Math.random() * 8000;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      targetPointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      shootingStar = null;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
    };

    const startLoop = () => {
      if (reducedMotion || rafId !== null) return;
      lastTime = performance.now();
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      if (!contained) {
        window.addEventListener("scroll", handleScroll, { passive: true });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = Boolean(framerReducedMotion) || event.matches;
      if (reducedMotion) {
        stopLoop();
        drawStatic();
      } else {
        startLoop();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    mediaQuery.addEventListener("change", handleMotionChange);

    if (!reducedMotion) {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, [contained, density, framerReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-0 z-0",
        contained ? "absolute h-full w-full" : "fixed h-full w-full",
        className
      )}
    />
  );
}
