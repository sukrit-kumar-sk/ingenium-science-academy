"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (default 6 per DESIGN.md §7). */
  maxTilt?: number;
  /** Show moving specular light sheen on hover. */
  glare?: boolean;
  /** Force-disable tilt interaction. */
  disabled?: boolean;
}

interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
}

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

/**
 * Hover tilt wrapper (DESIGN.md §7):
 * Tilts up to 6 deg toward the cursor with a subtle moving specular light sheen.
 * Automatically disables on touch devices and when prefers-reduced-motion is on.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 6,
  glare = true,
  disabled = false,
}: TiltCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const framerReducedMotion = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [tilt, setTilt] = useState<TiltState>(INITIAL_TILT);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const update = () => setIsTouchDevice(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const isDisabled =
    disabled || isTouchDevice || (isClient && Boolean(framerReducedMotion));

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (isDisabled || e.pointerType !== "mouse") return;
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);

    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;

    setTilt({
      rotateX,
      rotateY,
      glareX: Math.max(0, Math.min(100, px * 100)),
      glareY: Math.max(0, Math.min(100, py * 100)),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (tilt.active) {
      setTilt(INITIAL_TILT);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("relative rounded-2xl", className)}
      style={
        isDisabled
          ? undefined
          : {
              transform: tilt.active
                ? `perspective(900px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg)`
                : "perspective(900px) rotateX(0deg) rotateY(0deg)",
              transition: tilt.active
                ? "transform 120ms ease-out"
                : "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)",
              transformStyle: "preserve-3d",
              willChange: tilt.active ? "transform" : undefined,
            }
      }
    >
      {children}

      {!isDisabled && glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.12) 0%, rgba(56, 214, 245, 0.06) 35%, transparent 70%)`,
          }}
        />
      )}
    </div>
  );
}
